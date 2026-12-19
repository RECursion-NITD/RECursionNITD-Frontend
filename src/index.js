// eslint-disable-next-line
import ReactDOM from "react-dom/client";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "./index.css";
import { extendTheme, ChakraProvider } from "@chakra-ui/react";
import { BrowserRouter as Router } from "react-router-dom";
import App from "./App";

const theme = extendTheme({
  styles: {
    global: {
      "html, body": {
        backgroundColor: "var(--color-secondary)",
        color: "var(--color-accent)",
      },
    },
  },
  colors: {
    background: "#060913",
    surface: "#060913",
    outline: "rgba(248, 250, 252, 0.14)",
    heading: "#58CDFF",
    subHeading: "#F8FAFC",
    tertiaryText: "#F8FAFC",
    primary: "#58CDFF",
  },
  fonts: {
    heading: "Montserrat, Poppins, sans-serif",
    body: "Poppins, Open Sans, sans-serif",
    Montserrat: "Montserrat",
  },
  components: {
    Modal: {
      baseStyle: {
        dialog: {
          bg: "#060913",
          backdropFilter: "blur(22px)",
          border: "1px solid rgba(248, 250, 252, 0.12)",
          color: "#F8FAFC",
        },
      },
    },
    Menu: {
      baseStyle: {
        list: {
          bg: "#060913",
          backdropFilter: "blur(18px)",
          border: "1px solid rgba(248, 250, 252, 0.12)",
          color: "#F8FAFC",
        },
      },
    },
  },
});

const rawClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID || "";
const clientId = rawClientId.replace(/^https?:\/\//i, "").trim();

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <Router>
    <GoogleOAuthProvider clientId={clientId}>
      <ChakraProvider theme={theme}>
        <App />
      </ChakraProvider>
    </GoogleOAuthProvider>
  </Router>
);
