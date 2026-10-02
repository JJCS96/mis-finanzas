import { useCallback, useEffect, useState } from 'react'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'
import { db } from '../firebase'

export const INCOME_CATEGORIES = [
  { id: 'salario', label: 'Salario' },
  { id: 'freelance', label: 'Freelance' },
  { id: 'regalo', label: 'Regalo' },
  { id: 'reembolso', label: 'Reembolso' },
  { id: 'ventas', label: 'Ventas' },
  { id: 'otros', label: 'Otros' },
]

export function useIncomes(uid) {
  const [incomes, setIncomes] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!uid) return undefined
    setIncomes(null)
    setError(null)
    const q = query(
      collection(db, 'users', uid, 'incomes'),
      orderBy('date', 'desc'),
      orderBy('createdAt', 'desc'),
    )
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = []
        snap.forEach((d) => list.push({ id: d.id, ...d.data() }))
        setIncomes(list)
        setError(null)
      },
      (err) => {
        console.error('Firestore incomes onSnapshot error:', err)
        setError(String(err?.message || err))
      },
    )
    return unsub
  }, [uid])

  const addIncome = useCallback(
    async ({ amount, category, date, ...extra }) => {
      await addDoc(collection(db, 'users', uid, 'incomes'), {
        amount,
        category,
        date,
        createdAt: serverTimestamp(),
        ...extra,
      })
    },
    [uid],
  )

  const removeIncome = useCallback(
    async (id) => {
      await deleteDoc(doc(db, 'users', uid, 'incomes', id))
    },
    [uid],
  )

  const restoreIncome = useCallback(
    async (id, data) => {
      await setDoc(doc(db, 'users', uid, 'incomes', id), data)
    },
    [uid],
  )

  return { incomes, error, addIncome, removeIncome, restoreIncome }
}