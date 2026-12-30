import Pusher from 'pusher-js'
import api from '../api/client.js'

const { VITE_PUSHER_KEY: KEY, VITE_PUSHER_CLUSTER: CLUSTER } = import.meta.env
const TOGETHER_MS = 300 // several scans at once make one reload
const LEAVE_MS = 5000 // stay connected while moving between pages

const listeners = new Set()
let pusher, leaving, soon

function connect() {
  pusher = new Pusher(KEY, {
    cluster: CLUSTER,
    channelAuthorization: {
      customHandler: ({ channelName, socketId }, done) =>
        api.post('/broadcasting/auth', { channel_name: channelName, socket_id: socketId }).then((r) => done(null, r.data), (e) => done(e, null)),
    },
  })
  pusher.subscribe('private-resort').bind('changed', () => {
    clearTimeout(soon)
    soon = setTimeout(() => listeners.forEach((listener) => listener()), TOGETHER_MS)
  })
}

// Calls listener when anyone scans, sells, prints or deletes. Returns the function that stops it.
export function onChange(listener) {
  if (!KEY) return () => {}
  clearTimeout(leaving)
  listeners.add(listener)
  if (!pusher) connect()
  return () => {
    listeners.delete(listener)
    if (listeners.size) return
    leaving = setTimeout(() => {
      pusher.disconnect()
      pusher = null
    }, LEAVE_MS)
  }
}
