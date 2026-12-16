import { NavLink } from "react-router-dom";

const NavItem = ({ to, label, collapsed, isAction = false, onClick, children }) => (
  <NavLink
    to={to}
    end={isAction}
    onClick={onClick}
    title={collapsed ? label : undefined}
    className={({ isActive }) =>
      [
        "flex w-full items-center gap-6 px-4 py-2.5 text-[13.5px] transition-colors",
        "group-data-collapsed:justify-center group-data-collapsed:gap-0 group-data-collapsed:px-0",
        !isAction && isActive
          ? "bg-rent-primary-light font-medium text-rent-text"
          : "text-rent-text-secondary hover:bg-slate-50 hover:text-rent-text",
      ].join(" ")
    }
  >
    {children}
    {!collapsed && <span className="truncate">{label}</span>}
  </NavLink>
);

export default NavItem;