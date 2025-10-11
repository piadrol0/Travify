import Login from "../Login/Login";
import Card from "../Card/Card";
import "./App.module.css";
import { Route, Routes } from "react-router-dom";
import All from "../All/All";
import NotFound from "../NotFound/NotFound";
const App = () => {
  return (
    <>
      <Routes>
        <Route path="/Login" element={<Login />} />
        <Route path="/" element={<All/>} />
        <Route path="*" element={<NotFound/>} />
      </Routes>
    </>
  );
};

export default App;
