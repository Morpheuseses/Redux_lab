const { createStore } = require("redux")
const { Map, List } = require("immutable")


const INITIAL_STATE = Map({
  stream1: Map({events: List(), processed: 0}),
  stream2: Map({events: List(), processed: 0}),
  stream3: Map({events: List(), processed: 0}) 
})

// Action types
//'letters/added'
//'letters/cleared'

function appendToStream(state, action) {
  const {streamName, value} = action.payload

  if (!state.has(streamName)) {
    throw new Error(`appendToStream: unknown stream name - ${streamName}`)
  }
  return state.updateIn([streamName, "events"], events => events.push(value))
}

function markProcessed(state, action) {
  const {streamName, value} = action.payload

  if (!state.has(streamName)) {
    throw new Error(`appendToStream: unknown stream name - ${streamName}`)
  }

  return state.setIn([streamName, "processed"], value)
}

function streamsCleared() {
  return INITIAL_STATE
}

function reducer(state = INITIAL_STATE, action) {
  switch (action.type) {
    case 'stream/appended':
      return appendToStream(state, action) 
    case 'stream/processedSet':
      return markProcessed(state, action)
    case 'streams/cleared':
      return streamsCleared()
    default:
      return state
  }  
}

const store           = createStore(reducer)

const streamOut1      = document.getElementById("stream1")
const streamOut2      = document.getElementById("stream2")
const streamOut3      = document.getElementById("stream3")
const randomletterBtn = document.getElementById("randletterbtn")
const clearBtn        = document.getElementById("clearbtn")


// Observers
function render() {
  const state            = store.getState()

  streamOut1.textContent = state.getIn(['stream1','events']) 
  streamOut2.textContent = state.getIn(['stream2', 'events']) 
  streamOut3.textContent = state.getIn(['stream3', 'events'])
}
function makeLog() {
  console.log(JSON.stringify(store.getState().toJS()))
}

function makeObserver(sourceStream, targetStream, transform) {
  return function observer() {
    const state = store.getState()

    const sourceEvents    = state.getIn([sourceStream, "events"])
    const sourceProcessed = state.getIn([sourceStream, "processed"])

    if (sourceEvents.size === sourceProcessed) {
      return
    }

    const event = sourceEvents.last()
    const result = transform(event, state)

    store.dispatch({
      type: "stream/processedSet",
      payload: {
        streamName: sourceStream,
        value: sourceEvents.size 
      }
    })
    store.dispatch({
      type: "stream/appended",
      payload: {
        streamName: targetStream,
        value: result 
      }
    })
  }
}


const filterAscendingSeq = makeObserver(
  'stream1', 
  'stream2',
  (letter, state) => {
    const stream2Events = state.getIn(['stream2','events'])
    let newSeq          = letter

    if (stream2Events.size > 0) {
      const prevSeq  = stream2Events.last()
      const lastChar = prevSeq[prevSeq.length-1]

      if (lastChar < letter) {
        newSeq = prevSeq + letter
      }
    }
    return newSeq
  }
) 

const countSeqLength = makeObserver(
  "stream2",
  'stream3',
  (seq) => seq.length
) 

// subscribes observers 
store.subscribe(render)
store.subscribe(makeLog)

store.subscribe(filterAscendingSeq)
store.subscribe(countSeqLength)

function addLetter(letter) {
  if (/^[a-zA-Z]$/.test(letter))
    store.dispatch({ 
      type: 'stream/appended', 
      payload: {
        streamName: "stream1", 
        value: letter
      }
    })
  else
    throw new Error("addLetter: expected a letter, got something else")
}

function clearState() {
  store.dispatch({ type: 'streams/cleared'})
}

//event listeners
randomletterBtn.addEventListener("click", () => {
  let randLetter = String.fromCharCode(97+Math.floor(Math.random()*26)) 
  addLetter(randLetter)
})

clearBtn.addEventListener("click", () => {
  clearState()
})

