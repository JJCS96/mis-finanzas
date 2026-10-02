import { useCallback, useEffect, useState } from 'react'
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '../firebase'

const BUDGET_DOC = 'current'

function budgetRef(uid) {
  return doc(db, 'users', uid, 'budget', BUDGET_DOC)
}

export function useBudget(uid) {
  const [budget, setBudget] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!uid) {
      setLoading(false)
      return undefined
    }
    setLoading(true)
    const ref = budgetRef(uid)
    const unsub = onSnapshot(
      ref,
      (snap) => {
        setBudget(snap.exists() ? snap.data() : null)
        setLoading(false)
      },
      (err) => {
        console.error('Firestore budget onSnapshot error:', err)
        setLoading(false)
      },
    )
    return unsub
  }, [uid])

  const saveBudget = useCallback(
    async (data) => {
      const ref = budgetRef(uid)
      await setDoc(ref, { ...data, updatedAt: serverTimestamp() })
    },
    [uid],
  )

  return { budget, loading, saveBudget }
}