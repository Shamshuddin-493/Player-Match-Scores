const express=require('express')
const path=require('path')
const {open}=require('sqlite')
const sqlite3=require('sqlite3')
const app=express()
app.use(express.json())

const dbPath=path.join(__dirname,'cricketMatchDetails.db')

let db=null

const initializeDBAndServer=async ()=>{
    try{
    db=await open({
        filename:dbPath,
        driver:sqlite3.Database
    })
    app.listen(3000, () => {
      console.log('Server Running at http://localhost:3000/')
    })
    }
    catch(e){
        console.log(`DB Error: ${e.message}`)
    }
}

initializeDBAndServer()
const convertPlayerDbObjecttoResponseObject = dbObj => (
   {
    playerId: dbObj.player_id,
    playerName: dbObj.player_name,
  })

const convertMatchObjecttoResponseObject = dbObj => {
  return {
    matchId: dbObj.match_id,
    match: dbObj.match,
    year: dbObj.year,
  }
}
const convertPlayerMatchDbObjecttoResponseObject = dbObj => {
  return {
    playerMatchId: dbObj.player_match_id,
    playerId: dbObj.player_id,
    matchId: dbObj.matchId,
    score: dbObj.score,
    fours: dbObj.fours,
    sixes: dbObj.sixes,
  }
}

// api 1
app.get('/players/',async (req,res)=>{
    const getPlayers=`select * from player_details`
    const result=await db.all(getPlayers)
    res.send(result.map(i=>(convertPlayerDbObjecttoResponseObject(i))))
})

// api 2
app.get('/players/:playerId/',async (req,res)=>{
    const {playerId}=req.params
    const getPlayer=`select * from player_details where player_id=${playerId}`
    const result=await db.get(getPlayer)
    res.send(convertPlayerDbObjecttoResponseObject(result))
})

// api 3
app.put('/players/:playerId/',async (req,res)=>{
    const {playerId}=req.params
    const {playerName}=req.body
    const getPlayers=`update player_details set player_name='${playerName}' where player_id=${playerId}`
    await db.run(getPlayers)
    res.send('Player Details Updated')
})

// api 4
app.get('/matches/:matchId/',async (req,res)=>{
    const {matchId}=req.params
    const getMatch=`select * from match_details  where match_id=${matchId}`
    const result=await db.get(getMatch)
    res.send(convertMatchObjecttoResponseObject(result))
})

// api 5
app.get('/players/:playerId/matches',async (req,res)=>{
    const {playerId}=req.params
    const getmatchQuery=`select match_details.match_id,match,year from match_details inner join
    player_match_score on match_details.match_id=player_match_score.match_id where 
    player_match_score.player_id=${playerId}`
    const result=await db.all(getmatchQuery)
    res.send(result.map(convertMatchObjecttoResponseObject))
})

// api 6
app.get('/matches/:matchId/players',async (req,res)=>{
    const {matchId}=req.params
    const getplayerQuery=`select player_details.player_id as playerId,
    player_details.player_name as playerName 
    from player_details inner join
    player_match_score on player_details.player_id=player_match_score.player_id where 
    player_match_score.match_id=${matchId}`
    const result=await db.all(getplayerQuery)
    res.send(result)
})

// api 7
app.get('/players/:playerId/playerScores', async (request, response) => {
  const {playerId} = request.params
  const getplayerQuery = `
    SELECT
    player_details.player_id AS playerId,
    player_details.player_name AS playerName,
    SUM(player_match_score.score) AS totalScore,
    SUM(fours) AS totalFours,
    SUM(sixes) AS totalSixes
    FROM
    player_details INNER JOIN player_match_score ON player_details.player_id=player_match_score.player_id
    where
     player_details.player_id=${playerId};`
  const player = await db.get(getplayerQuery)
  response.send(player)
})

module.exports = app










































// const express = require('express')
// const path = require('path')
// const {open} = require('sqlite')
// const sqlite3 = require('sqlite3')
// const app = express()
// app.use(express.json())
// const dbPath = path.join(__dirname, 'cricketMatchDetails.db')

// let db = null

// const initializeDBAndServer = async () => {
//   try {
//     db = await open({
//       filename: dbPath,
//       driver: sqlite3.Database,
//     })
//     app.listen(3000, () => {
//       console.log('Server Running at http://localhost:3000/')
//     })
//   } catch (e) {
//     console.log(`DB Error: ${e.message}`)
//     process.exit(1)
//   }
// }

// initializeDBAndServer()
// const convertPlayerDbObjecttoResponseObject = dbObj => {
//   return {
//     playerId: dbObj.player_id,
//     playerName: dbObj.player_name,
//   }
// }
// const convertMatchObjecttoResponseObject = dbObj => {
//   return {
//     matchId: dbObj.match_id,
//     match: dbObj.match,
//     year: dbObj.year,
//   }
// }
// const convertPlayerMatchDbObjecttoResponseObject = dbObj => {
//   return {
//     playerMatchId: dbObj.player_match_id,
//     playerId: dbObj.player_id,
//     matchId: dbObj.matchId,
//     score: dbObj.score,
//     fours: dbObj.fours,
//     sixes: dbObj.sixes,
//   }
// }

// // Api 1 GET
// app.get('/players/', async (request, response) => {
//   const getPlayerQuery = `
//     SELECT
//     player_id AS playerId,
//     player_name AS playerName
//     FROM
//     player_details;`
//   const playerArray = await db.all(getPlayerQuery)
//   response.send(playerArray)
// })
// // /api2  GET
// app.get('/players/:playerId/', async (request, response) => {
//   const {playerId} = request.params
//   const getplayerQuery = `
//     SELECT
//     player_id AS playerId,
//     player_name AS playerName
//     FROM
//     player_details
//     where
//      player_id=${playerId};`
//   const player = await db.get(getplayerQuery)
//   response.send(player)
// })
// // api3 PUT
// app.put('/players/:playerId/', async (request, response) => {
//   const {playerId} = request.params
//   const playerDetails = request.body
//   const {playerName} = playerDetails
//   const updatePlayerQuery = `
//     UPDATE
//       player_details
//     SET
//     player_name='${playerName}'
//     where player_id=${playerId};`

//   await db.run(updatePlayerQuery)
//   response.send('Player Details Updated')
// })
// // /api4  GET
// app.get('/matches/:matchId/', async (request, response) => {
//   const {matchId} = request.params
//   const getmatchQuery = `
//     SELECT
//     match_id AS matchId,
//     match,
//     year
//     FROM
//     match_details
//     where
//      match_id=${matchId};`
//   const player = await db.get(getmatchQuery)
//   response.send(player)
// })
// // /api5  GET
// app.get('/players/:playerId/matches', async (request, response) => {
//   const {playerId} = request.params
//   const getplayerQuery = `
//     SELECT
//     match_id AS matchId,
//     match,
//     year
//     FROM
//     player_match_score NATURAL JOIN match_details
//     where
//      player_id=${playerId};`
//   const player = await db.all(getplayerQuery)
//   response.send(player)
// })
// // /api6  GET
// app.get('/matches/:matchId/players', async (request, response) => {
//   const {matchId} = request.params
//   const getplayerQuery = `
//     SELECT
//     player_match_score.player_id AS playerId,
//     player_name AS playerName
//     FROM
//     player_details INNER JOIN player_match_score ON player_details.player_id=player_match_score.player_id
//     where
//      match_id=${matchId};`
//   const player = await db.all(getplayerQuery)
//   response.send(player)
// })

// // /api7  GET
// app.get('/players/:playerId/playerScores', async (request, response) => {
//   const {playerId} = request.params
//   const getplayerQuery = `
//     SELECT
//     player_details.player_id AS playerId,
//     player_details.player_name AS playerName,
//     SUM(player_match_score.score) AS totalScore,
//     SUM(fours) AS totalFours,
//     SUM(sixes) AS totalSixes
//     FROM
//     player_details INNER JOIN player_match_score ON player_details.player_id=player_match_score.player_id
//     where
//      player_details.player_id=${playerId};`
//   const player = await db.get(getplayerQuery)
//   response.send(player)
// })

// module.exports = app
