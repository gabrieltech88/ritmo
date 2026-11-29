import NavBar from "@/components/NavBar/NavBar"
import { BrowserRouter, Route, Routes } from "react-router"

function App() {


  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<NavBar />} />
        </Routes>

      </BrowserRouter>
    </>
  )
}

export default App
