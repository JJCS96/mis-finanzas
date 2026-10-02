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

export const CATEGORIES = [
  { id: 'comida', label: 'Comida' },
  { id: 'transporte', label: 'Transporte' },
  { id: 'ocio', label: 'Ocio' },
  { id: 'compras', label: 'Compras' },
  { id: 'servicios', label: 'Servicios' },
  { id: 'salud', label: 'Salud' },
  { id: 'otros', label: 'Otros' },
]

export function categoryLabel(id) {
  const c = CATEGORIES.find((c) => c.id === id)
  return c ? c.label : id
}

export function resolveCategoryLabel(name, fixed = CATEGORIES) {
  const f = fixed.find((c) => c.id === name)
  return f ? f.label : name
}

export function resolveCategoryIcon(name, customCategories = [], fixed = CATEGORIES) {
  if (fixed.some((c) => c.id === name)) return name
  const custom = customCategories.find((c) => c.name === name)
  return custom ? custom.icon : null
}

export function useExpenses(uid) {
  const [expenses, setExpenses] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!uid) return undefined
    setExpenses(null)
    setError(null)
    const q = query(
      collection(db, 'users', uid, 'expenses'),
      orderBy('date', 'desc'),
      orderBy('createdAt', 'desc'),
    )
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = []
        snap.forEach((d) => list.push({ id: d.id, ...d.data() }))
        setExpenses(list)
        setError(null)
      },
      (err) => {
        console.error('Firestore onSnapshot error:', err)
        const msg = String(err?.message || '')
        const linkMatch = msg.match(/https:\/\/console\.firebase\.google\.com[^\s"'`]+/)
        if (msg.includes('requires an index') || err?.code === 'failed-precondition') {
          setError({
            message: 'Falta un índice en Firestore para ordenar los gastos.',
            link: linkMatch ? linkMatch[0] : null,
          })
        } else {
          setError({
            message: 'No se pudieron cargar los datos. Revisa las reglas de Firestore y tu conexión.',
            link: null,
          })
        }
      },
    )
    return unsub
  }, [uid])

  const addExpense = useCallback(
    async ({ amount, category, date, ...extra }) => {
      await addDoc(collection(db, 'users', uid, 'expenses'), {
        amount,
        category,
        date,
        createdAt: serverTimestamp(),
        ...extra,
      })
    },
    [uid],
  )

  const removeExpense = useCallback(
    async (id) => {
      await deleteDoc(doc(db, 'users', uid, 'expenses', id))
    },
    [uid],
  )

  const restoreExpense = useCallback(
    async (id, data) => {
      await setDoc(doc(db, 'users', uid, 'expenses', id), data)
    },
    [uid],
  )

  return { expenses, error, addExpense, removeExpense, restoreExpense }
}