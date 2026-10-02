import { useCallback, useEffect, useState } from 'react'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../firebase'
import { recurringMovementId } from '../utils/recurring'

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

  /**
   * Crea los movimientos pendientes de un recurrente y avanza `lastGenerated`, todo en
   * una transacción. Cada movimiento usa un id fijo por mes, así que si dos dispositivos
   * lo generan a la vez, el segundo encuentra el documento y no lo duplica.
   *
   * @param {object} r Movimiento recurrente.
   * @param {Array<{ month: string, date: string }>} pending Salida de pendingRecurringMonths.
   * @returns {Promise<number>} Cuántos movimientos se crearon.
   */
  const generateRecurring = useCallback(
    async (r, pending) => {
      if (pending.length === 0) return 0
      const collectionName = r.kind === 'ingreso' ? 'incomes' : 'expenses'
      const recurringRef = doc(db, 'users', uid, 'recurring', r.id)
      const movementRefs = pending.map((p) =>
        doc(db, 'users', uid, collectionName, recurringMovementId(r.id, p.month)),
      )

      return runTransaction(db, async (tx) => {
        // En una transacción, todas las lecturas van antes que las escrituras.
        const recurringSnap = await tx.get(recurringRef)
        const movementSnaps = await Promise.all(movementRefs.map((ref) => tx.get(ref)))
        if (!recurringSnap.exists()) return 0

        let created = 0
        movementSnaps.forEach((snap, i) => {
          if (snap.exists()) return
          tx.set(movementRefs[i], {
            amount: Number(r.amount) || 0,
            category: r.category,
            date: pending[i].date,
            recurringId: r.id,
            recurringMonth: pending[i].month,
            createdAt: serverTimestamp(),
          })
          created++
        })
        tx.update(recurringRef, { lastGenerated: pending[pending.length - 1].month })
        return created
      })
    },
    [uid],
  )

  return { recurring, error, addRecurring, editRecurring, removeRecurring, generateRecurring }
}