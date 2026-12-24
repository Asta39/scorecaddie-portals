'use client'
import { EmptyState } from '@/components/empty-state'

import React, { useState, useRef } from 'react'
import { Camera, X, Check, Loader2, AlertTriangle } from 'lucide-react'
import { createClient } from '@/lib/supabase-client'
import { courseIdFor } from '@/lib/course-id'
import { preparePhoto } from '@/lib/upload/client'

type HoleScore = {
  hole: number
  par: number
  score: number | null
}

type ScanResult = {
  player_slot: string
  matched_name: string
  confidence: number
  round_type: string
  holes: HoleScore[]
  front_9_total: number | null
  back_9_total: number | null
  gross_total: number | null
  warnings: string[]
}

interface ScorecardScannerModalProps {
  isOpen: boolean
  onClose: () => void
  competitionId: string
  playerId: string
  playerName: string
  clubId: string
  clubName: string
  onScanSuccess: () => void
}

export function ScorecardScannerModal({
  isOpen,
  onClose,
  competitionId,
  playerId,
  playerName,
  clubId,
  clubName,
  onScanSuccess
}: ScorecardScannerModalProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [scanResult, setScanResult] = useState<ScanResult | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  if (!isOpen) return null

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setIsScanning(true)
      setError(null)

      // Checked, shrunk and stripped of its location before it leaves this
      // computer; the function checks it again.
      const photo = await preparePhoto(file, 2000)
      const reader = new FileReader()
      reader.onloadend = async () => {
        const base64String = reader.result as string
        
        try {
          const { data, error: fnError } = await supabase.functions.invoke('scan-scorecard', {
            body: {
              imageBase64: base64String,
              playerName,
              clubName
            }
          })

          if (fnError) throw fnError
          
          if (data.error) throw new Error(data.error)

          setScanResult(data.result)
        } catch (err) {
          setError((err as { message?: string }).message || 'Failed to scan scorecard')
        } finally {
          setIsScanning(false)
        }
      }
      reader.readAsDataURL(photo)
    } catch (err) {
      setError((err as Error).message)
      setIsScanning(false)
    }
  }

  const handleScoreChange = (holeNum: number, newScore: string) => {
    if (!scanResult) return
    const scoreVal = newScore === '' ? null : parseInt(newScore)
    
    setScanResult({
      ...scanResult,
      holes: scanResult.holes.map(h => 
        h.hole === holeNum ? { ...h, score: isNaN(scoreVal!) ? null : scoreVal } : h
      )
    })
  }

  const handleSave = async () => {
    if (!scanResult) return
    setIsSaving(true)
    setError(null)

    try {
      // Saved the same way the app saves a certified competition card
      // (competition_providers.dart): one Round per player per competition,
      // with stable ids, so scanning a card again updates it instead of
      // adding a second round. courseIdFor accepts a club or a course id.
      const roundId = `comp_${competitionId}_${playerId}`
      const now = new Date().toISOString()
      const scored = scanResult.holes.filter(h => h.score !== null)
      const coursePar = scanResult.holes.reduce((sum, h) => sum + (h.par ?? 4), 0)
      const gross = scanResult.gross_total ?? scored.reduce((sum, h) => sum + (h.score ?? 0), 0)

      const courseId = await courseIdFor(supabase, clubId)
      const { data: course } = await supabase
        .from('Course')
        .select('name')
        .eq('id', courseId)
        .maybeSingle()

      const { error: roundError } = await supabase
        .from('Round')
        .upsert({
          id: roundId,
          userId: playerId,
          courseId,
          courseName: course?.name ?? clubName,
          coursePar,
          playedAt: now,
          totalScore: gross,
          scoreVsPar: gross - coursePar,
          holesPlayed: scored.length,
          source: 'COMPETITION_SCANNED',
          scannerConfidence: scanResult.confidence,
          scannerPlayerSlot: scanResult.player_slot,
          createdAt: now,
          updatedAt: now,
        }, { onConflict: 'id' })

      if (roundError) throw roundError

      if (scored.length > 0) {
        const { error: hsError } = await supabase
          .from('HoleScore')
          .upsert(scored.map(h => ({
            id: `hs_${roundId}_${h.hole}`,
            roundId,
            holeNumber: h.hole,
            score: h.score,
            par: h.par ?? 4,
            putts: 0,
          })), { onConflict: 'id' })

        if (hsError) throw hsError
      }

      onScanSuccess()
      onClose()
    } catch (err) {
      setError((err as { message?: string }).message || 'Failed to save scores')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-bold text-lg">Scan Scorecard for {playerName}</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-md">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 text-sm flex items-start gap-2">
              <AlertTriangle size={16} className="mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {!scanResult && !isScanning && (
            <div className="text-center py-10">
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileSelect}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-full shadow-md"
              >
                <Camera size={20} />
                Open Camera / Upload
              </button>
              <p className="text-sm text-gray-500 mt-4">
                Take a clear photo of the physical scorecard. Ensure the player&apos;s name and scores are legible.
              </p>
            </div>
          )}

          {isScanning && (
            <EmptyState busy title="Reading your scorecard…">
              Finding each hole&apos;s par, stroke index and yardage. This takes a few seconds.
            </EmptyState>
          )}

          {scanResult && !isScanning && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-md text-sm text-blue-800 space-y-1">
                <p><strong>OCR Confidence:</strong> {(scanResult.confidence * 100).toFixed(0)}%</p>
                <p><strong>Matched Name on Card:</strong> {scanResult.matched_name}</p>
                <p><strong>Round Type:</strong> {scanResult.round_type.replace('_', ' ')}</p>
                {scanResult.warnings?.length > 0 && (
                  <div className="mt-2 text-amber-700">
                    <span className="font-bold flex items-center gap-1"><AlertTriangle size={14}/> Warnings:</span>
                    <ul className="list-disc pl-5 mt-1">
                      {scanResult.warnings.map((w, i) => <li key={i}>{w}</li>)}
                    </ul>
                  </div>
                )}
              </div>

              <div>
                <h4 className="font-bold mb-3">Review & Correct Scores</h4>
                <div className="grid grid-cols-9 gap-2">
                  {scanResult.holes.map((h) => (
                    <div key={h.hole} className="text-center">
                      <div className="text-xs font-semibold bg-gray-100 py-1 rounded-t border border-b-0 border-gray-200">
                        {h.hole}
                      </div>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        value={h.score ?? ''}
                        onChange={(e) => handleScoreChange(h.hole, e.target.value)}
                        className="w-full text-center py-1 border border-gray-200 rounded-b text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                        placeholder="-"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {scanResult && !isScanning && (
          <div className="p-4 border-t bg-gray-50 flex items-center justify-between">
            <button
              onClick={() => {
                setScanResult(null)
                fileInputRef.current?.click()
              }}
              className="btn-secondary text-sm"
              disabled={isSaving}
            >
              Rescan
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="btn-primary flex items-center gap-2"
            >
              {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
              {isSaving ? 'Saving...' : 'Confirm & Save Scores'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
