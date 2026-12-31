import assert from 'node:assert/strict'

// Runs inside the schema test transaction, with the emulated auth and storage schemas.
export async function assertOwnPieces(client, rejected) {
  const userA = '00000000-0000-4000-8000-0000000000a1'
  const userB = '00000000-0000-4000-8000-0000000000b1'
  await client.query('INSERT INTO auth.users (id) VALUES ($1), ($2)', [userA, userB])
  const bucket = await client.query("SELECT public, allowed_mime_types FROM storage.buckets WHERE id='user-photos'")
  assert.deepEqual(bucket.rows[0], { public: false, allowed_mime_types: ['image/jpeg'] })

  const signIn = async id => {
    await client.query('RESET ROLE')
    await client.query("SELECT set_config('request.jwt.claim.sub', $1, true)", [id])
    await client.query('SET LOCAL ROLE authenticated')
  }
  const addPhoto = 'INSERT INTO user_photo (own_piece_id, side, storage_path) VALUES ($1, $2, $3)'
  const addObject = "INSERT INTO storage.objects (bucket_id, name) VALUES ('user-photos', $1)"

  await signIn(userA)
  const piece = (await client.query("INSERT INTO user_own_piece (item_type, country_name, denomination) VALUES ('coin','Japón','100 yenes') RETURNING id")).rows[0].id
  await client.query(addPhoto, [piece, 'obverse', `${userA}/a.jpg`])
  await client.query(addObject, [`${userA}/a.jpg`])
  await rejected(addPhoto, '23505', [piece, 'obverse', `${userA}/again.jpg`])
  await rejected(addPhoto, '23514', [piece, 'reverse', `${userB}/stolen.jpg`])
  await rejected(addObject, '42501', [`${userB}/stolen.jpg`])
  await rejected("INSERT INTO user_own_piece (item_type, country_name, denomination) VALUES ('coin',' ','1')", '23514')
  await client.query("UPDATE user_own_piece SET currency_code='JPY' WHERE id=$1", [piece])
  await rejected("UPDATE user_own_piece SET currency_code='yen' WHERE id=$1", '23514', [piece])
  await rejected("INSERT INTO user_photo (side, storage_path) VALUES ('obverse', $1)", '23514', [`${userA}/orphan.jpg`])

  await signIn(userB)
  assert.equal((await client.query('SELECT id FROM user_own_piece')).rowCount, 0)
  assert.equal((await client.query('SELECT id FROM user_photo')).rowCount, 0)
  assert.equal((await client.query('SELECT name FROM storage.objects')).rowCount, 0)
  assert.equal((await client.query('DELETE FROM storage.objects')).rowCount, 0)
  // Another user's piece cannot receive photos, even under the intruder's own folder.
  await rejected(addPhoto, '23503', [piece, 'reverse', `${userB}/b.jpg`])

  await client.query('RESET ROLE')
  await client.query('SET LOCAL ROLE anon')
  await rejected('SELECT * FROM user_own_piece', '42501')
  await rejected('SELECT * FROM user_photo', '42501')
  assert.equal((await client.query('SELECT name FROM storage.objects')).rowCount, 0)

  await signIn(userA)
  await client.query('DELETE FROM user_own_piece WHERE id=$1', [piece])
  assert.equal((await client.query('SELECT id FROM user_photo')).rowCount, 0)
  await client.query('RESET ROLE')
}
