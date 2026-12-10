import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Outlet,
  Link,
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";
import useAuth from "../hooks/useAuth";
import {
  Box,
  Flex,
  Text,
  Button,
  IconButton,
  Collapse,
  VStack,
  HStack,
  useToast,
} from "@chakra-ui/react";
import { keyframes } from "@emotion/react";
import { HamburgerIcon, CloseIcon } from "@chakra-ui/icons";
import Footer from "./Footer";
import CodingBackground from "./CodingBackground";
import { getProfile } from "../api/userInfo";
import logo from "../assets/images/logoInverted.png";

// Navigation configuration
const NAV_LINKS = [
  { to: "/experience", label: "Interview Experiences" },
  { to: "/events", label: "Events" },
  { to: "/leaderboard", label: "Leaderboard" },
  { to: "/get_started", label: "Getting Started" },
  { to: "/practice", label: "Practice" },
  { to: "/team", label: "Team" },
];

// Subtle top shimmer animation for the active pill
const pulseGlow = keyframes`
  0%, 100% { box-shadow: 0 0 12px rgba(88, 205, 255, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.2); }
  50% { box-shadow: 0 0 20px rgba(88, 205, 255, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.35); }
`;

const Layout = () => {
  const { user, logoutUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Sliding pill state for desktop navigation
  const [pillStyle, setPillStyle] = useState({
    left: 0,
    width: 0,
    opacity: 0,
  });
  const navContainerRef = useRef(null);
  const itemRefs = useRef([]);

  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const toggleMenu = () => setIsOpen((prev) => !prev);

  // Close mobile drawer on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Calculate active or hovered pill position
  const updatePillPosition = useCallback((targetEl) => {
    if (!targetEl || !navContainerRef.current) {
      setPillStyle((prev) => ({ ...prev, opacity: 0 }));
      return;
    }
    const containerRect = navContainerRef.current.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();

    setPillStyle({
      left: targetRect.left - containerRect.left,
      width: targetRect.width,
      opacity: 1,
    });
  }, []);

  // Snap pill to the currently active route
  const snapPillToActive = useCallback(() => {
    const activeIndex = NAV_LINKS.findIndex((item) =>
      location.pathname.startsWith(item.to)
    );
    if (activeIndex !== -1 && itemRefs.current[activeIndex]) {
      updatePillPosition(itemRefs.current[activeIndex]);
    } else {
      setPillStyle((prev) => ({ ...prev, opacity: 0 }));
    }
  }, [location.pathname, updatePillPosition]);

  // Recalculate pill on route change or window resize
  useEffect(() => {
    snapPillToActive();
    window.addEventListener("resize", snapPillToActive);
    return () => window.removeEventListener("resize", snapPillToActive);
  }, [snapPillToActive]);

  // Enforce Profile Completeness "Jail"
  useEffect(() => {
    const checkProfile = async () => {
      if (user && location.pathname !== "/profile/edit") {
        try {
          const profile = await getProfile();
          const isNameMissing =
            !profile.name ||
            (typeof profile.name === "string" && profile.name.trim() === "");
          const isCollegeMissing =
            !profile.college ||
            (typeof profile.college === "string" &&
              profile.college.trim() === "");

          if (isNameMissing || isCollegeMissing) {
            toast({
              title: "Profile Incomplete",
              description:
                "You must complete your profile (Name & College) to continue.",
              status: "warning",
              duration: 3000,
              isClosable: true,
            });
            navigate("/profile/edit", { replace: true });
          }
        } catch (error) {
          console.error("Profile check failed", error);
          if (error.response?.status === 404) {
            navigate("/profile/edit", { replace: true });
          }
        }
      }
    };
    checkProfile();
  }, [user, location.pathname, navigate, toast]);

  // Track scroll depth for dynamic glass compaction
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* Unified Ambient Glass Canvas */}
      <div className="glass-ambient-bg" />
      <div className="glass-ambient-grid" />
      <CodingBackground />

      {/* Floating Glassmorphic Command Bar */}
      <Box
        position="fixed"
        top={{ base: "10px", md: isScrolled ? "10px" : "16px" }}
        left="0"
        right="0"
        px={{ base: "0.75rem", md: "1.5rem" }}
        zIndex="40"
        pointerEvents="none"
        transition="top 0.3s cubic-bezier(0.22, 1, 0.36, 1)"
      >
        <Flex
          as="header"
          position="relative"
          maxW={isScrolled ? "1220px" : "1290px"}
          mx="auto"
          h={isScrolled ? "58px" : "66px"}
          alignItems="center"
          justifyContent="space-between"
          px={{ base: "1rem", md: "1.35rem" }}
          borderRadius="full"
          pointerEvents="auto"
          bg={
            isScrolled
              ? "rgba(8, 13, 26, 0.72)"
              : "rgba(11, 18, 34, 0.36)"
          }
          backdropFilter="blur(22px) saturate(180%)"
          sx={{ WebkitBackdropFilter: "blur(22px) saturate(180%)" }}
          border="1px solid"
          borderColor={
            isScrolled
              ? "rgba(88, 205, 255, 0.28)"
              : "rgba(255, 255, 255, 0.12)"
          }
          boxShadow={
            isScrolled
              ? "0 18px 40px -10px rgba(0, 0, 0, 0.65), 0 0 24px rgba(88, 205, 255, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.12)"
              : "0 10px 30px -5px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.1)"
          }
          transition="all 0.35s cubic-bezier(0.22, 1, 0.36, 1)"
          overflow="hidden"
          _before={{
            content: "\"\"",
            position: "absolute",
            top: 0,
            left: "15%",
            right: "15%",
            height: "1px",
            background:
              "linear-gradient(90deg, transparent, rgba(88, 205, 255, 0.55), transparent)",
            opacity: isScrolled ? 0.9 : 0.45,
            transition: "opacity 0.3s ease",
          }}
        >
          {/* Left: Brand Identity */}
          <Link
            to="/"
            style={{
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: "11px",
            }}
          >
            <Box
              position="relative"
              display="flex"
              alignItems="center"
              justifyContent="center"
              transition="transform 0.3s ease"
              _hover={{ transform: "scale(1.06) rotate(-3deg)" }}
            >
              <img
                src={logo}
                alt="RECursion Logo"
                style={{
                  height: isScrolled ? "32px" : "36px",
                  width: "auto",
                  filter: "drop-shadow(0 0 12px rgba(88, 205, 255, 0.45))",
                  transition: "height 0.3s ease",
                }}
              />
            </Box>
            <Flex alignItems="baseline" gap="1px">
              <Text
                fontSize={{ base: "xl", md: isScrolled ? "xl" : "2xl" }}
                fontWeight="800"
                color="#F8FAFC"
                letterSpacing="-0.03em"
                fontFamily="Montserrat, sans-serif"
                transition="font-size 0.3s ease"
              >
                <Box
                  as="span"
                  bgGradient="linear(to-r, #58CDFF, #8BE0FF)"
                  bgClip="text"
                  fontWeight="900"
                >
                  REC
                </Box>
                ursion
              </Text>
              {/* Subtle blinking terminal cursor accent */}
              
            </Flex>
          </Link>

          {/* Center: Recessed Inner Glass Dock with Magnetic Sliding Pill */}
          <Flex
            ref={navContainerRef}
            position="relative"
            display="none"
            sx={{ "@media (min-width: 1150px)": { display: "flex" } }}
            alignItems="center"
            bg="rgba(4, 9, 20, 0.42)"
            border="1px solid rgba(255, 255, 255, 0.07)"
            borderRadius="full"
            p="4px"
            boxShadow="inset 0 2px 6px rgba(0, 0, 0, 0.35)"
            onMouseLeave={snapPillToActive}
          >
            {/* Animated Sliding Highlight Pill */}
            <Box
              position="absolute"
              top="4px"
              bottom="4px"
              left={`${pillStyle.left}px`}
              width={`${pillStyle.width}px`}
              opacity={pillStyle.opacity}
              borderRadius="full"
              bg="linear-gradient(135deg, rgba(88, 205, 255, 0.2) 0%, rgba(52, 170, 255, 0.12) 100%)"
              border="1px solid rgba(88, 205, 255, 0.42)"
              animation={`${pulseGlow} 4s infinite ease-in-out`}
              transition="all 0.28s cubic-bezier(0.25, 1, 0.5, 1)"
              pointerEvents="none"
              zIndex="0"
            />

            {NAV_LINKS.map((item, idx) => (
              <Box
                key={item.to}
                ref={(el) => (itemRefs.current[idx] = el)}
                onMouseEnter={(e) => updatePillPosition(e.currentTarget)}
                zIndex="1"
              >
                <MenuItem to={item.to}>{item.label}</MenuItem>
              </Box>
            ))}
          </Flex>

          {/* Right: Desktop Auth Actions */}
          <Flex
            display="none"
            sx={{ "@media (min-width: 1150px)": { display: "flex" } }}
            alignItems="center"
            gap="10px"
          >
            {!user ? (
              <Link to="/login">
                <Button
                  size="sm"
                  h="38px"
                  px={5}
                  borderRadius="full"
                  position="relative"
                  overflow="hidden"
                  bg="rgba(88, 205, 255, 0.12)"
                  color="#58CDFF"
                  fontWeight="600"
                  letterSpacing="0.02em"
                  border="1px solid rgba(88, 205, 255, 0.45)"
                  transition="all 0.25s ease"
                  _hover={{
                    bg: "linear-gradient(135deg, #58CDFF 0%, #34AAFF 100%)",
                    color: "#04111D",
                    borderColor: "#58CDFF",
                    transform: "translateY(-1px)",
                    boxShadow: "0 6px 20px rgba(88, 205, 255, 0.4)",
                  }}
                  _active={{ transform: "translateY(0)" }}
                >
                  Login
                </Button>
              </Link>
            ) : (
              <HStack spacing={2.5}>
                <Link to="/profile/edit">
                  <Button
                    size="sm"
                    h="38px"
                    px={4}
                    borderRadius="full"
                    bg="rgba(255, 255, 255, 0.05)"
                    color="#E2E8F0"
                    fontWeight="500"
                    border="1px solid rgba(255, 255, 255, 0.14)"
                    transition="all 0.25s ease"
                    _hover={{
                      bg: "rgba(88, 205, 255, 0.14)",
                      borderColor: "rgba(88, 205, 255, 0.5)",
                      color: "#58CDFF",
                    }}
                  >
                    <Flex align="center" gap={2}>
                      <Box
                        w="7px"
                        h="7px"
                        borderRadius="full"
                        bg="#58CDFF"
                        boxShadow="0 0 8px #58CDFF"
                      />
                      <Text>Profile</Text>
                    </Flex>
                  </Button>
                </Link>
                <Button
                  size="sm"
                  h="38px"
                  px={5}
                  borderRadius="full"
                  onClick={logoutUser}
                  bg="linear-gradient(135deg, #58CDFF 0%, #34AAFF 100%)"
                  color="#04111D"
                  fontWeight="700"
                  boxShadow="0 4px 14px rgba(88, 205, 255, 0.28)"
                  transition="all 0.25s ease"
                  _hover={{
                    filter: "brightness(1.08)",
                    transform: "translateY(-1px)",
                    boxShadow: "0 6px 22px rgba(88, 205, 255, 0.48)",
                  }}
                  _active={{ transform: "translateY(0)" }}
                >
                  Logout
                </Button>
              </HStack>
            )}
          </Flex>

          {/* Mobile Hamburger Trigger */}
          <IconButton
            color="#F8FAFC"
            display="flex"
            sx={{ "@media (min-width: 1150px)": { display: "none" } }}
            icon={isOpen ? <CloseIcon boxSize={3.5} /> : <HamburgerIcon boxSize={5} />}
            aria-label="Toggle Menu"
            variant="ghost"
            w="40px"
            h="40px"
            borderRadius="full"
            bg={isOpen ? "rgba(88, 205, 255, 0.18)" : "rgba(255, 255, 255, 0.06)"}
            border="1px solid"
            borderColor={isOpen ? "rgba(88, 205, 255, 0.45)" : "rgba(255, 255, 255, 0.12)"}
            _hover={{
              bg: "rgba(88, 205, 255, 0.2)",
              color: "#58CDFF",
              borderColor: "rgba(88, 205, 255, 0.45)",
            }}
            onClick={toggleMenu}
          />
        </Flex>
      </Box>

      {/* Mobile Glass Drawer */}
      <Collapse in={isOpen} animateOpacity>
        <Box
          bg="rgba(8, 13, 26, 0.94)"
          backdropFilter="blur(28px) saturate(180%)"
          sx={{ WebkitBackdropFilter: "blur(28px) saturate(180%)" }}
          border="1px solid rgba(88, 205, 255, 0.22)"
          borderRadius="3xl"
          top={{ base: "76px", md: "86px" }}
          left={{ base: "12px", md: "24px" }}
          right={{ base: "12px", md: "24px" }}
          maxH="calc(100vh - 96px)"
          position="fixed"
          zIndex="39"
          px={5}
          py={6}
          overflowY="auto"
          boxShadow="0 24px 50px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.1)"
          onClick={() => setIsOpen(false)}
        >
          <VStack spacing={2.5} maxW="440px" mx="auto">
            {NAV_LINKS.map((item) => (
              <Box key={item.to} w="100%">
                <NavLink
                  to={item.to}
                  style={({ isActive }) => ({
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    padding: "13px 20px",
                    borderRadius: "16px",
                    fontWeight: isActive ? 700 : 500,
                    fontSize: "0.98rem",
                    color: isActive ? "#58CDFF" : "#E2E8F0",
                    background: isActive
                      ? "linear-gradient(90deg, rgba(88, 205, 255, 0.16) 0%, rgba(88, 205, 255, 0.05) 100%)"
                      : "rgba(255, 255, 255, 0.03)",
                    border: isActive
                      ? "1px solid rgba(88, 205, 255, 0.4)"
                      : "1px solid rgba(255, 255, 255, 0.07)",
                    transition: "all 0.2s ease",
                  })}
                >
                  {({ isActive }) => (
                    <>
                      <span>{item.label}</span>
                      {isActive && (
                        <Box
                          w="7px"
                          h="7px"
                          borderRadius="full"
                          bg="#58CDFF"
                          boxShadow="0 0 10px #58CDFF"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              </Box>
            ))}

            <Box
              w="100%"
              h="1px"
              bgGradient="linear(to-r, transparent, rgba(255,255,255,0.12), transparent)"
              my={2}
            />

            <Flex w="100%" gap={3} direction="column">
              {!user ? (
                <Link to="/login" style={{ width: "100%" }}>
                  <Button
                    w="100%"
                    h="46px"
                    borderRadius="full"
                    bg="linear-gradient(135deg, #58CDFF 0%, #34AAFF 100%)"
                    color="#04111D"
                    fontWeight="bold"
                    boxShadow="0 6px 20px rgba(88, 205, 255, 0.35)"
                  >
                    Login
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/profile/edit" style={{ width: "100%" }}>
                    <Button
                      w="100%"
                      h="44px"
                      borderRadius="full"
                      bg="rgba(255, 255, 255, 0.06)"
                      color="#58CDFF"
                      border="1px solid rgba(88, 205, 255, 0.4)"
                    >
                      Edit Profile
                    </Button>
                  </Link>
                  <Button
                    w="100%"
                    h="44px"
                    borderRadius="full"
                    onClick={logoutUser}
                    bg="linear-gradient(135deg, #58CDFF 0%, #34AAFF 100%)"
                    color="#04111D"
                    fontWeight="bold"
                  >
                    Logout
                  </Button>
                </>
              )}
            </Flex>
          </VStack>
        </Box>
      </Collapse>

      <div className="App">
        <Outlet />
      </div>
      <Footer />
    </>
  );
};

const MenuItem = ({ to, children }) => {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        display: "block",
        textDecoration: "none",
        padding: "7px 15px",
        borderRadius: "9999px",
        fontSize: "0.88rem",
        fontWeight: isActive ? 700 : 500,
        letterSpacing: "0.01em",
        color: isActive ? "#58CDFF" : "#CBD5E1",
        transition: "color 0.2s ease",
        whiteSpace: "nowrap",
      })}
    >
      {children}
    </NavLink>
  );
};

export default Layout;