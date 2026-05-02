import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { serveStatic } from 'hono/cloudflare-workers'
import authRoutes from './routes/auth'
import residentsRoutes from './routes/residents'
import visitorsRoutes from './routes/visitors'
import complaintsRoutes from './routes/complaints'
import noticesRoutes from './routes/notices'
import billingRoutes from './routes/billing'
import dashboardRoutes from './routes/dashboard'
import superAdminRoutes from './routes/superadmin'

const app = new Hono()

app.use('*', cors())
app.use('*', logger())

// Static files
app.use('/static/*', serveStatic({ root: './' }))

// API Routes
app.route('/api/auth', authRoutes)
app.route('/api/residents', residentsRoutes)
app.route('/api/visitors', visitorsRoutes)
app.route('/api/complaints', complaintsRoutes)
app.route('/api/notices', noticesRoutes)
app.route('/api/billing', billingRoutes)
app.route('/api/dashboard', dashboardRoutes)
app.route('/api/superadmin', superAdminRoutes)

// All routes → single HTML shell (JS router handles pages)
app.get('*', (c) => c.html(getHTML()))

function getHTML(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SocietyOS — Smart Society Management Platform</title>
  <meta name="description" content="All-in-one society management platform. Visitors, billing, complaints, notices — managed effortlessly.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Poppins:wght@600;700;800;900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
  <link rel="stylesheet" href="/static/style.css">
  <link rel="stylesheet" href="/static/landing.css">
</head>
<body>
  <div id="root"></div>
  <div id="toast-container"></div>
  <script src="/static/app.js"></script>
</body>
</html>`
}

export default app
