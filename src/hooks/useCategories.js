import { useCallback, useEffect, useState } from 'react'
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase'

export function useCategories(uid, kind = 'expenses') {
  const catCol = kind === 'incomes' ? 'incomeCategories' : 'categories'
  const itemCol = kind === 'incomes' ? 'incomes' : 'expenses'
  const [categories, setCategories] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!uid) return undefined
    setCategories([])
    setError(null)
    const q = query(
      collection(db, 'users', uid, catCol),
      orderBy('createdAt', 'asc'),
    )
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = []
        snap.forEach((d) => list.push({ id: d.id, ...d.data() }))
        setCategories(list)
        setError(null)
      },
      (err) => {
        console.error(`Firestore ${catCol} onSnapshot error:`, err)
        setError(String(err?.message || err))
      },
    )
    return unsub
  }, [uid, catCol])

  const addCategoryWithItem = useCallback(
    async ({ amount, date, name, icon }) => {
      const batch = writeBatch(db)
      batch.set(doc(collection(db, 'users', uid, catCol)), {
        name,
        icon,
        createdAt: serverTimestamp(),
      })
      batch.set(doc(collection(db, 'users', uid, itemCol)), {
        amount,
        category: name,
        date,
        createdAt: serverTimestamp(),
      })
      await batch.commit()
    },
    [uid, catCol, itemCol],
  )

  const editCategory = useCallback(
    async (categoryId, oldName, { name, icon }, expenseIds) => {
      const batch = writeBatch(db)
      batch.update(doc(db, 'users', uid, catCol, categoryId), { name, icon })
      for (const expenseId of expenseIds) {
        batch.update(doc(db, 'users', uid, itemCol, expenseId), { category: name })
      }
      await batch.commit()
    },
    [uid, catCol, itemCol],
  )

  const deleteCategory = useCallback(
    async (categoryId) => {
      await deleteDoc(doc(db, 'users', uid, catCol, categoryId))
    },
    [uid, catCol],
  )

  return { categories, error, addCategoryWithItem, editCategory, deleteCategory }
}