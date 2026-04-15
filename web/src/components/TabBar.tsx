import { NavLink } from "react-router-dom";
import { t } from "../lib/i18n.js";

export default function TabBar() {
  return (
    <nav className="tabbar">
      <NavLink to="/" end>{t.nav.home}</NavLink>
      <NavLink to="/history">{t.nav.history}</NavLink>
      <NavLink to="/coach">{t.nav.coach}</NavLink>
      <NavLink to="/settings">{t.nav.settings}</NavLink>
    </nav>
  );
}
