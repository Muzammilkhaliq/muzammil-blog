
import { useState, useEffect } from "react";
import Create from "./create";
import Home from "./Home";
import Navbar from "./Navbar";
import { BrowserRouter as Router, Route, Switch } from "react-router-dom";
import BlogDetails from "./BlogDetails";
import NotFound from "./Notfound";
import Edit from "./Edit";
import About from "./About";
import Footer from "./Footer";
import Saved from "./Saved";
import Login from "./Login";


function App() {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("darkMode") === "true";
  });

  useEffect(() => {
    localStorage.setItem("darkMode", darkMode);

    document.body.classList.toggle("dark-mode", darkMode);
  }, [darkMode]);

  const toggleTheme = () => {
    setDarkMode((previousMode) => !previousMode);
  };

  return (
    <Router>
      <div className={`App ${darkMode ? "dark-theme" : "light-theme"}`}>
        <Navbar darkMode={darkMode} toggleTheme={toggleTheme} />

        <div className="content">
          <Switch>
            <Route exact path="/">
              <Home />
            </Route>

            <Route path="/create">
              <Create />
            </Route>

            <Route exact path="/about">
              <About />
            </Route>

            <Route path="/blogs/:id">
              <BlogDetails />
            </Route>

            <Route path="/edit/:id">
              <Edit />
            </Route>
            <Route exact path="/saved">
  <Saved />
</Route>
<Route exact path="/login">
  <Login />
</Route>

            <Route path="*">
              <NotFound />
            </Route>
          </Switch>

          <Footer />
        </div>
      </div>
    </Router>
  );
}

export default App;