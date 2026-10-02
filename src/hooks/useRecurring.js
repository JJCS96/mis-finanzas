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
  updateDoc,
} from 'firebase/firestore'
import { db } from '../firebase'

export function useRecurring(uid) {
  const [recurring, setRecurring] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!uid) return undefined
    setRecurring(null)
    setError(null)
    const q = query(collection(db, 'users', uid, 'recurring'), orderBy('createdAt', 'desc'))
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = []
        snap.forEach((d) => list.push({ id: d.id, ...d.data() }))
        setRecurring(list)
        setError(null)
      },
      (err) => {
        console.error('Firestore recurring onSnapshot error:', err)
        setError(String(err?.message || err))
      },
    )
    return unsub
  }, [uid])

  const addRecurring = useCallback(
    async ({ kind, category, amount, date }) => {
      await addDoc(collection(db, 'users', uid, 'recurring'), {
        kind,
        category,
        amount,
        dayOfMonth: Number(date.slice(8, 10)),
        lastGenerated: date.slice(0, 7),
        createdAt: serverTimestamp(),
      })
    },
    [uid],
  )

  const editRecurring = useCallback(
    async (id, { amount, category, dayOfMonth }) => {
      await updateDoc(doc(db, 'users', uid, 'recurring', id), { amount, category, dayOfMonth })
    },
    [uid],
  )

  const removeRecurring = useCallback(
    async (id) => {
      await deleteDoc(doc(db, 'users', uid, 'recurring', id))
    },
    [uid],
  )

  const setLastGenerated = useCallback(
    async (id, monthKey) => {
      await updateDoc(doc(db, 'users', uid, 'recurring', id), { lastGenerated: monthKey })
    },
    [uid],
  )

  return { recurring, error, addRecurring, editRecurring, removeRecurring, setLastGenerated }
}