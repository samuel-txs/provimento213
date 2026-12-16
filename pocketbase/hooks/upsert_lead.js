routerAdd(
  'POST',
  '/backend/v1/leads/upsert',
  (e) => {
    const role = e.auth ? e.auth.get('role') : ''
    if (role !== 'admin' && role !== 'vendedor') {
      return e.forbiddenError('Sem permissão para salvar contatos')
    }

    const body = e.requestInfo().body
    const email = body.email
    if (!email) {
      return e.badRequestError('Email is required')
    }

    let record
    try {
      record = $app.findFirstRecordByData('leads', 'email', email)
    } catch (_) {
      // Lead not found, will create one
    }

    if (record) {
      if (role !== 'admin' && record.getString('vendedor_id') !== e.auth.id) {
        return e.forbiddenError('Este lead pertence a outro vendedor')
      }
      if (body.nome) record.set('nome', body.nome)
      if (body.telefone) record.set('telefone', body.telefone)
      if (body.cartorio) record.set('cartorio', body.cartorio)
      if (body.cnpj) record.set('cnpj', body.cnpj)
      if (body.score !== undefined) record.set('score', body.score)

      if (body.autorizacao) {
        const currentNotes = record.getString('notas') || ''
        if (!currentNotes.includes('Autorizou contato')) {
          record.set(
            'notas',
            (currentNotes + '\nAutorizou contato comercial em: ' + new Date().toISOString()).trim(),
          )
        }
      }

      $app.save(record)

      if (body.respostas_json) {
        const histCol = $app.findCollectionByNameOrId('diagnosticos_historico')
        const histRec = new Record(histCol)
        histRec.set('lead_id', record.id)
        histRec.set('score_total', body.score !== undefined ? body.score : record.get('score'))
        histRec.set('data_diagnostico', new Date().toISOString())
        histRec.set('respostas_json', body.respostas_json)
        $app.save(histRec)
      }

      return e.json(200, record)
    } else {
      const collection = $app.findCollectionByNameOrId('leads')
      record = new Record(collection)
      record.set('nome', body.nome || '')
      record.set('email', body.email)
      record.set('telefone', body.telefone || '')
      record.set('cartorio', body.cartorio || '')
      record.set('cnpj', body.cnpj || '')
      record.set('status', 'novo')
      if (role === 'vendedor') record.set('vendedor_id', e.auth.id)
      if (body.score !== undefined) record.set('score', body.score)

      if (body.autorizacao) {
        record.set('notas', 'Autorizou contato comercial em: ' + new Date().toISOString())
      }

      $app.save(record)

      if (body.respostas_json) {
        const histCol = $app.findCollectionByNameOrId('diagnosticos_historico')
        const histRec = new Record(histCol)
        histRec.set('lead_id', record.id)
        histRec.set('score_total', body.score !== undefined ? body.score : record.get('score'))
        histRec.set('data_diagnostico', new Date().toISOString())
        histRec.set('respostas_json', body.respostas_json)
        $app.save(histRec)
      }

      return e.json(200, record)
    }
  },
  $apis.requireAuth(),
)
