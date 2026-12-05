import { useLocation, useNavigate } from "react-router-dom";

/* A link that goes to a section of the home page (like #categories).
   Normal "#id" links clash with the hash router, so we scroll ourselves. */
function SectionLink(props) {
  const navigate = useNavigate();
  const location = useLocation();

  function go(e) {
    e.preventDefault();
    if (location.pathname === "/") {
      const el = document.getElementById(props.section);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/", { state: { scrollTo: props.section } });
    }
  }

  return <a href={"#" + props.section} onClick={go}>{props.children}</a>;
}

export default SectionLink;
