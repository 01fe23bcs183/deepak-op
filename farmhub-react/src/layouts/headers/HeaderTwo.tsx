 
import { Link } from 'react-router-dom'
import { useState } from 'react'
import NavMenu from './menu/NavMenu' 
import useSticky from '../../hooks/use-sticky'
import Offcanvas from '../../components/common/Offcanvas'
import SearchBar from '../../components/common/SearchBar'

export default function HeaderTwo() {

	const { sticky } = useSticky()
  const [open, setOpen] = useState(false)
  const [serchOpen, setSearchOpen] = useState(false)



  return (
    <>
      <header id="header-sticky" className={`header-2 ${sticky ? "sticky" : ""}`}>
        <div className="container">
          <div className="mega-menu-wrapper">
            <div className="header-main">
              <div className="header-left">
                <div className="logo">
                  <Link to="/" className="header-logo">
                    <img src="assets/img/logo/logo.png" alt="logo-img" />
                  </Link>
                </div>
              </div>
              <div className="header-right d-flex justify-content-end align-items-center">
                <div className="mean__menu-wrapper d-none d-xl-block">
                  <div className="main-menu">
                    <nav id="mobile-menu">
                       <NavMenu />
                    </nav>
                  </div>
                </div>
                <div className="search-adjust">
                  <a style={{cursor: "pointer"}} className="search-trigger d-center" onClick={() => setSearchOpen(!serchOpen)}>
                    <i className="fa-solid fa-magnifying-glass"></i>
                  </a>
                  <Link to="/profile" className="d-center mx-3" style={{fontSize: '20px', color: '#1f4e3d'}} title="My Profile">
                    <i className="fa-solid fa-user-circle"></i>
                  </Link>
                  <div className="header-button d-sm-block d-none">
                    <Link to="/login" className="cmn-btn round100">
                      Login
                      <i className="fa-solid fa-arrow-right"></i>
                    </Link>
                  </div>
                </div>
                <div className="header__hamburger d-xl-none my-auto">
                  <div className="sidebar__toggle" onClick={() => setOpen(!open)}>
                    <i className="fas fa-bars"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <Offcanvas open={open} setOpen={setOpen} />
      <SearchBar serchOpen={serchOpen} setSearchOpen={setSearchOpen} />


    </>
  )
}
