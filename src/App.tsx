import { createBrowserRouter, Navigate, Outlet, ScrollRestoration } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import Home from './components/Home'
import NoiseOverlay from './components/NoiseOverlay'

function Layout() {
  return (
    <div className="relative min-h-dvh w-full bg-bg font-body text-heading">
      <NoiseOverlay />
      <Outlet />
      <ScrollRestoration />
    </div>
  )
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      {
        path: '/projects/:slug',
        lazy: async () => ({ Component: (await import('./components/ProjectPage')).default }),
        HydrateFallback: () => null,
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
