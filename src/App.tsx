import React, { useEffect, useRef, useState } from 'react'
import { nanoid } from 'nanoid'
import GameRoom from './components/GameRoom'
import type { Room, Player } from './types'
import { saveRoom, getRoom, subscribeRoom, touchPresence } from './utils/roomManager'

export default function App() {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [room, setRoom] = useState<Room | null>(null)
  const [player, setPlayer] = useState<Player | null>(null)
  const unsubRef = useRef<(() => void) | null>(null)
  const presenceRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (unsubRef.current) unsubRef.current()
      if (presenceRef.current) clearInterval(presenceRef.current)
    }
  }, [])

  const createRoom = async () => {
    if (!name) return alert('Digite seu nome')
    const roomCode = Math.random().toString(36).slice(2, 7).toUpperCase()
    const host: Player = { id: nanoid(), name, isImpostor: false, lastSeen: Date.now() }
    const newRoom: Room = { code: roomCode, players: [host], word: null, isStarted: false }
    await saveRoom(newRoom)
    setPlayer(host)
    setRoom(newRoom)
    const unsub = subscribeRoom(roomCode, r => setRoom(r))
    unsubRef.current = unsub
    startPresence(roomCode, host.id)
  }

  const joinRoom = async () => {
    if (!name || !code) return alert('Digite nome e código')
    const existing = await getRoom(code)
    if (!existing) return alert('Sala não encontrada')
    const newPlayer: Player = { id: nanoid(), name, isImpostor: false, lastSeen: Date.now() }
    const updated = { ...existing, players: [...existing.players, newPlayer] }
    await saveRoom(updated)
    setPlayer(newPlayer)
    setRoom(updated)
    const unsub = subscribeRoom(code, r => setRoom(r))
    unsubRef.current = unsub
    startPresence(code, newPlayer.id)
  }

  const startPresence = (roomCode: string, playerId: string) => {
    touchPresence(roomCode, playerId).catch(console.error)
    if (presenceRef.current) clearInterval(presenceRef.current)
    presenceRef.current = window.setInterval(() => {
      touchPresence(roomCode, playerId).catch(console.error)
    }, 8000)
  }

  const leave = () => window.location.reload()

  if (!room || !player) {
    return (
      <div className="container">
        <div className="card">
          <h1>Impostor Word Game</h1>
          <input placeholder="Seu nome" value={name} onChange={e=>setName(e.target.value)} style={{padding:8,width:'100%',marginBottom:8}}/>
          <input placeholder="Código da sala" value={code} onChange={e=>setCode(e.target.value)} style={{padding:8,width:'100%',marginBottom:8}}/>
          <div style={{display:'flex',gap:8}}>
            <button className="btn" onClick={joinRoom}>Entrar</button>
            <button className="btn" onClick={createRoom}>Criar Sala</button>
          </div>
        </div>
      </div>
    )
  }

  return <GameRoom room={room} player={player} onLeaveRoom={leave} onUpdateRoom={r=>setRoom(r)} />
}
