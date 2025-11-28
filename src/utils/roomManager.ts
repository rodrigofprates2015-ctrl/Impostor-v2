import { db } from '../lib/firebaseClient'
import { doc, setDoc, getDoc, onSnapshot, updateDoc } from 'firebase/firestore'
import type { Room } from '../types'

export const roomRef = (code: string) => doc(db, 'rooms', code)

export async function saveRoom(room: Room) {
  await setDoc(roomRef(room.code), room)
}

export async function getRoom(code: string): Promise<Room | null> {
  const snap = await getDoc(roomRef(code))
  if (!snap.exists()) return null
  return snap.data() as Room
}

export function subscribeRoom(code: string, cb: (room: Room | null) => void) {
  return onSnapshot(roomRef(code), snap => {
    if (!snap.exists()) return cb(null)
    cb(snap.data() as Room)
  })
}

export async function touchPresence(code: string, playerId: string) {
  const snap = await getDoc(roomRef(code))
  if (!snap.exists()) return
  const room = snap.data() as Room
  const now = Date.now()
  const players = room.players.map(p => p.id === playerId ? { ...p, lastSeen: now } : p)
  await updateDoc(roomRef(code), { players })
}
