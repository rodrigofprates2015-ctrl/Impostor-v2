import React, { useEffect, useState } from 'react'
import type { Room, Player } from '../types'
import { subscribeRoom, saveRoom } from '../utils/roomManager'
import { getRandomWord } from '../utils/wordList'

export default function GameRoom({ room, player, onLeaveRoom, onUpdateRoom }: { room: Room, player: Player, onLeaveRoom: ()=>void, onUpdateRoom: (r: Room)=>void }) {
  const [currentRoom, setCurrentRoom] = useState(room)
  const [copied, setCopied] = useState(false)
  const isHost = currentRoom.players[0].id === player.id

  useEffect(() => {
    const unsub = subscribeRoom(currentRoom.code, updated => {
      if (updated) {
        setCurrentRoom(updated)
        onUpdateRoom(updated)
        const updatedPlayer = updated.players.find(p => p.id === player.id)
        if (updatedPlayer) player.isImpostor = updatedPlayer.isImpostor
      }
    })
    return () => unsub()
  }, [currentRoom.code, onUpdateRoom, player])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentRoom.code)
      setCopied(true)
      setTimeout(()=>setCopied(false),2000)
    } catch(e) { console.error(e) }
  }

  const handleStart = async () => {
    if (currentRoom.players.length < 3) return alert('Precisa de pelo menos 3 jogadores')
    const rand = Math.floor(Math.random() * currentRoom.players.length)
    const word = getRandomWord()
    const updatedPlayers = currentRoom.players.map((p,i)=>({ ...p, isImpostor: i===rand }))
    const updatedRoom: Room = { ...currentRoom, players: updatedPlayers, word, isStarted: true }
    await saveRoom(updatedRoom)
    setCurrentRoom(updatedRoom)
    onUpdateRoom(updatedRoom)
  }

  const handleNewRound = async () => {
    const rand = Math.floor(Math.random() * currentRoom.players.length)
    const word = getRandomWord()
    const updatedPlayers = currentRoom.players.map((p,i)=>({ ...p, isImpostor: i===rand }))
    const updatedRoom: Room = { ...currentRoom, players: updatedPlayers, word, isStarted: true }
    await saveRoom(updatedRoom)
    setCurrentRoom(updatedRoom)
    onUpdateRoom(updatedRoom)
  }

  return (
    <div className="container">
      <div className="card">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <h2>Sala de Jogo</h2>
          <div>
            <strong>{currentRoom.code}</strong>
            <button onClick={handleCopy} style={{marginLeft:8}}>Copiar</button>
            <button onClick={onLeaveRoom} style={{marginLeft:8}}>Sair</button>
          </div>
        </div>
        <hr style={{margin:'12px 0'}}/>
        <h3>Jogadores ({currentRoom.players.length})</h3>
        <ul>
          {currentRoom.players.map((p,idx)=>(
            <li key={p.id}>{p.name}{p.id===player.id ? ' (você)' : ''}{idx===0 ? ' [HOST]' : ''}</li>
          ))}
        </ul>

        {!currentRoom.isStarted ? (
          <div style={{marginTop:12}}>
            <p>{isHost ? 'Inicie quando estiver pronto' : 'Aguardando host'}</p>
            {isHost && <button className="btn" onClick={handleStart}>Iniciar Jogo</button>}
          </div>
        ) : (
          <div style={{marginTop:12}}>
            {player.isImpostor ? (
              <div style={{background:'#fee2e2',padding:12,borderRadius:8}}><h3>Você é o IMPOSTOR!</h3><p>Você não sabe a palavra.</p></div>
            ) : (
              <div style={{background:'#ecfdf5',padding:12,borderRadius:8}}><h3>PALAVRA SECRETA</h3><p style={{fontWeight:800,fontSize:20}}>{currentRoom.word}</p></div>
            )}
            {isHost && <button className="btn" style={{marginTop:12}} onClick={handleNewRound}>Nova Rodada</button>}
          </div>
        )}
      </div>
    </div>
  )
}
