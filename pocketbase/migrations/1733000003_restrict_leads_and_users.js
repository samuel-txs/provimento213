migrate(
  (app) => {
    const leads = app.findCollectionByNameOrId('leads')
    const papel =
      "@request.auth.id != '' && (@request.auth.role = 'admin' || @request.auth.role = 'vendedor')"
    leads.viewRule = papel
    leads.updateRule = papel
    leads.deleteRule = papel
    app.save(leads)

    const users = app.findCollectionByNameOrId('users')
    users.createRule = "@request.auth.id != '' && @request.auth.role = 'admin'"
    app.save(users)
  },
  (app) => {
    const leads = app.findCollectionByNameOrId('leads')
    leads.viewRule = "@request.auth.id != ''"
    leads.updateRule = "@request.auth.id != ''"
    leads.deleteRule = "@request.auth.id != ''"
    app.save(leads)

    const users = app.findCollectionByNameOrId('users')
    users.createRule = null
    app.save(users)
  },
)
