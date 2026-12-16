migrate(
  (app) => {
    const leads = app.findCollectionByNameOrId('leads')
    leads.listRule = "@request.auth.role = 'admin' || @request.auth.role = 'vendedor'"
    app.save(leads)
  },
  (app) => {
    const leads = app.findCollectionByNameOrId('leads')
    leads.listRule = "@request.auth.id != ''"
    app.save(leads)
  },
)
