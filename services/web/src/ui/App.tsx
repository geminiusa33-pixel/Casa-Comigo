import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Card,
  makeStyles,
  MessageBar,
  MessageBarBody,
  Spinner,
  Tab,
  TabList,
  Text,
  tokens,
} from "@fluentui/react-components";
import type { Session } from "@supabase/supabase-js";
import {
  ChatMultiple24Regular,
  Home24Regular,
  Heart24Regular,
  PeopleCommunity24Regular,
  Person24Regular,
  Location24Regular,
} from "@fluentui/react-icons";
import { hasSupabasePublicConfig } from "../api/config";
import { apiRequest } from "../api/http";
import { supabase } from "../api/supabase";
import { AuthPanel } from "./AuthPanel";
import { BlockedProfiles } from "./BlockedProfiles";
import { DiscoveryView } from "./DiscoveryView";
import { MatchesView } from "./MatchesView";
import { ProfileEditor } from "./ProfileEditor";
import { LandingPage } from "./LandingPage";
import { ProfileAvatar } from "./ProfileAvatar";
import { NotificationsBell } from "./NotificationsBell";
import { PasswordRecoveryPanel } from "./PasswordRecoveryPanel";
import type { AppNotification } from "../api/notifications";

const useStyles = makeStyles({
  app: { minHeight: "100vh", color: tokens.colorNeutralForeground1 },
  topbar: {
    height: "72px",
    padding: "0 5vw",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: tokens.colorNeutralBackground1,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    "@media (max-width: 760px)": { padding: "0 5vw" },
  },
  brand: { display: "flex", alignItems: "center", gap: "11px" },
  brandMark: {
    width: "38px", height: "38px", borderRadius: "13px", display: "grid",
    placeItems: "center", backgroundColor: "#e7eee5", color: "#315b43",
  },
  brandName: { fontWeight: 700, letterSpacing: "-.4px" },
  topActions: { display: "flex", alignItems: "center", gap: "12px" },
  layout: {
    width: "min(1160px, 90vw)", margin: "38px auto 72px",
    display: "grid", gridTemplateColumns: "minmax(0, 1fr) 292px", gap: "32px",
    "@media (max-width: 760px)": { gridTemplateColumns: "1fr", width: "90vw", marginTop: "26px" },
  },
  heading: { marginBottom: "24px" },
  eyebrow: {
    color: "#58745e", fontSize: "12px", letterSpacing: "1.5px",
    textTransform: "uppercase", fontWeight: 700,
  },
  title: {
    margin: "7px 0 8px", fontSize: "34px", lineHeight: 1.15, letterSpacing: "-1px",
    "@media (max-width: 760px)": { fontSize: "29px" },
  },
  subtitle: { color: tokens.colorNeutralForeground2, margin: 0, lineHeight: 1.6 },
  nav: { margin: "24px 0" },
  hero: {
    padding: "28px", borderRadius: "18px",
    background: "linear-gradient(120deg, #eaf0e8 0%, #f1efe4 100%)",
    display: "grid", gridTemplateColumns: "1fr auto", gap: "20px", alignItems: "center",
    "@media (max-width: 760px)": { gridTemplateColumns: "1fr" },
  },
  heroTitle: { fontSize: "21px", lineHeight: 1.3, margin: "0 0 8px", maxWidth: "470px" },
  heroText: { margin: 0, lineHeight: 1.55, color: "#4b5c50", maxWidth: "490px" },
  heroIcon: {
    width: "80px", height: "80px", borderRadius: "26px", display: "grid",
    placeItems: "center", backgroundColor: "rgba(255,255,255,.62)", color: "#47644d",
    "@media (max-width: 760px)": { display: "none" },
  },
  sectionTitle: { margin: "30px 0 14px", fontSize: "18px" },
  profileCard: { padding: "22px", borderRadius: "16px", boxShadow: "0 2px 10px rgba(32,42,34,.04)" },
  profileTop: { display: "flex", gap: "16px", alignItems: "center" },
  avatar: { width: "60px", height: "60px", backgroundColor: "#e7e9d8", color: "#43553c" },
  profileName: { fontSize: "18px", fontWeight: 650 },
  profileMeta: { color: tokens.colorNeutralForeground2, marginTop: "3px" },
  tags: { display: "flex", flexWrap: "wrap", gap: "8px", margin: "18px 0" },
  sideCard: { padding: "20px", borderRadius: "16px", marginBottom: "14px" },
  sideTitle: { fontWeight: 650, margin: "0 0 8px" },
  sideText: { margin: 0, color: tokens.colorNeutralForeground2, lineHeight: 1.55 },
  step: { display: "flex", gap: "11px", alignItems: "flex-start", marginTop: "16px" },
  stepDot: {
    minWidth: "25px", height: "25px", display: "grid", placeItems: "center",
    borderRadius: "50%", backgroundColor: "#edf1e9", color: "#45634d", fontWeight: 700, fontSize: "12px",
  },
  status: { marginTop: "18px" },
  footer: { marginTop: "18px", color: tokens.colorNeutralForeground3, fontSize: "12px", lineHeight: 1.5 },
  housingHero: {
    overflow: "hidden", borderRadius: "16px", border: `1px solid ${tokens.colorNeutralStroke2}`,
    background: "#e8eee5", boxShadow: "0 16px 40px rgba(32,55,45,.08)",
  },
  housingHeroInner: {
    minHeight: "320px", display: "grid", gridTemplateColumns: "minmax(0, 1.12fr) minmax(280px, .88fr)",
    "@media (max-width: 760px)": { gridTemplateColumns: "1fr", minHeight: "auto" },
  },
  housingHeroCopy: { padding: "38px", display: "flex", flexDirection: "column", justifyContent: "center", "@media (max-width: 760px)": { padding: "28px 24px" } },
  housingEyebrow: { color: "#58745e", fontSize: "12px", fontWeight: 700, letterSpacing: "1.2px", textTransform: "uppercase" },
  housingTitle: { margin: "10px 0 12px", maxWidth: "520px", fontFamily: 'Georgia, "Times New Roman", serif', fontSize: "38px", lineHeight: 1.08, letterSpacing: "-1.2px", "@media (max-width: 760px)": { fontSize: "31px" } },
  housingText: { maxWidth: "560px", margin: 0, color: "#4b5c50", lineHeight: 1.65 },
  housingActions: { display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "24px" },
  housingVisual: { position: "relative", minHeight: "320px", backgroundImage: 'url("/images/sample-woman.jpg")', backgroundSize: "cover", backgroundPosition: "center 35%", "@media (max-width: 760px)": { minHeight: "210px", order: -1 } },
  housingVisualLabel: { position: "absolute", left: "18px", bottom: "18px", padding: "10px 13px", borderRadius: "8px", backgroundColor: "rgba(255,255,255,.92)", color: "#315b43", fontSize: "12px", fontWeight: 700, boxShadow: "0 8px 24px rgba(32,55,45,.12)" },
  housingSearchBar: { marginTop: "18px", padding: "10px", borderRadius: "12px", display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "8px", backgroundColor: "#fff", border: `1px solid ${tokens.colorNeutralStroke2}`, boxShadow: "0 10px 30px rgba(32,55,45,.08)", "@media (max-width: 760px)": { gridTemplateColumns: "1fr" } },
  housingSearchField: { minHeight: "48px", padding: "8px 12px", display: "flex", flexDirection: "column", justifyContent: "center", borderRight: `1px solid ${tokens.colorNeutralStroke2}`, "@media (max-width: 760px)": { borderRight: "none", borderBottom: `1px solid ${tokens.colorNeutralStroke2}` } },
  housingSearchLabel: { color: tokens.colorNeutralForeground3, fontSize: "11px", textTransform: "uppercase", letterSpacing: ".7px", marginBottom: "3px" },
  housingSearchValue: { color: "#30483a", fontSize: "14px", fontWeight: 650 },
  housingGrid: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "14px", marginTop: "16px", "@media (max-width: 760px)": { gridTemplateColumns: "1fr" } },
  housingSearchCard: { position: "relative", overflow: "hidden", padding: "22px", borderRadius: "12px", minHeight: "156px", display: "flex", flexDirection: "column", justifyContent: "space-between", boxShadow: "none", border: `1px solid ${tokens.colorNeutralStroke2}`, transition: "transform .18s ease, border-color .18s ease", ":hover": { transform: "translateY(-3px)", borderColor: "#aab8a4" } },
  housingCity: { display: "block", fontFamily: 'Georgia, "Times New Roman", serif', fontSize: "21px", marginBottom: "6px" },
  housingCardText: { color: tokens.colorNeutralForeground2, margin: 0, lineHeight: 1.45, fontSize: "13px" },
  externalNote: { margin: "14px 0 0", color: tokens.colorNeutralForeground3, fontSize: "12px", lineHeight: 1.5 },
});

const navItems = [
  { value: "descobrir", label: "Descobrir pessoas", icon: <PeopleCommunity24Regular /> },
  { value: "matches", label: "Conversas", icon: <ChatMultiple24Regular /> },
  { value: "casas", label: "Casas", icon: <Home24Regular /> },
  { value: "favoritos", label: "Favoritos", icon: <Heart24Regular /> },
  { value: "perfil", label: "Perfil", icon: <Person24Regular /> },
];

export function App() {
  const styles = useStyles();
  const [selected, setSelected] = useState("inicio");
  const [session, setSession] = useState<Session | null>(null);
  const [conversationMatchId, setConversationMatchId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState<"landing" | "sign-in" | "sign-up">("landing");
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [apiIdentity, setApiIdentity] = useState<string | null>(null);
  const [apiError, setApiError] = useState("");
  const [ownPhotoPath, setOwnPhotoPath] = useState<string | null>(null);
  const [, setUnreadNotifications] = useState(0);
  const [notificationGroupId, setNotificationGroupId] = useState<string | null>(null);
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);
  const [showStoryBanner, setShowStoryBanner] = useState(false);
  const [showSupportBanner, setShowSupportBanner] = useState(false);
  const currentLabel = navItems.find((item) => item.value === selected)?.label ?? "Descobrir";
  const updateOwnPhotoPath = useCallback((photoPath: string | null) => setOwnPhotoPath(photoPath), []);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    const recoveryType = new URLSearchParams(window.location.hash.slice(1)).get("type");
    if (recoveryType === "recovery") setPasswordRecovery(true);
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setApiError(`Não foi possível recuperar a sessão: ${error.message}`);
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (event === "PASSWORD_RECOVERY") setPasswordRecovery(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) {
      setApiIdentity(null);
      setApiError("");
      setOwnPhotoPath(null);
      setUnreadNotifications(0);
      setNotificationGroupId(null);
      return;
    }

    const controller = new AbortController();
    void apiRequest<{ userId: string; email: string | null }>(
      "/api/auth/session",
      session.access_token,
      { signal: controller.signal },
    ).then((identity) => {
      setApiIdentity(identity.userId);
      setApiError("");
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) {
        setApiError(error instanceof Error ? error.message : "Não foi possível validar a sessão na API.");
      }
    });

    return () => controller.abort();
  }, [session]);

  useEffect(() => {
    if (!session) return;

    const controller = new AbortController();
    void apiRequest<{ photoPath: string | null }>("/api/profile", session.access_token, {
      signal: controller.signal,
    }).then((profile) => {
      setOwnPhotoPath(profile.photoPath ?? null);
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) {
        console.error("Não foi possível carregar a foto do perfil autenticado.", error);
      }
    });

    return () => controller.abort();
  }, [session?.access_token]);

  useEffect(() => {
    if (!session) return;
    const params = new URLSearchParams(window.location.search);
    const resourceType = params.get("openType");
    const resourceId = params.get("openId");
    if (!resourceId || (resourceType !== "match" && resourceType !== "group")) return;

    setSelected("matches");
    setConversationMatchId(resourceType === "match" ? resourceId : null);
    setNotificationGroupId(resourceType === "group" ? resourceId : null);
    window.history.replaceState({}, "", window.location.pathname);
  }, [session?.access_token]);

  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      setApiError(`Não foi possível terminar a sessão: ${error.message}`);
      return;
    }
    setShowStoryBanner(false);
    setAuthMode("landing");
    setSelected("inicio");
  }

  if (authLoading) {
    return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}><Spinner label="A carregar sessão…" /></div>;
  }

  if (passwordRecovery && session) {
    return (
      <PasswordRecoveryPanel
        onCompleted={() => {
          window.history.replaceState({}, "", window.location.pathname);
          setPasswordRecovery(false);
        }}
      />
    );
  }

  if (!session) {
    if (authMode === "landing") {
      return (
        <LandingPage
          onSignIn={() => setAuthMode("sign-in")}
          onSignUp={() => setAuthMode("sign-up")}
          showStoryBanner={showStoryBanner}
          onOpenStoryBanner={() => setShowStoryBanner(true)}
          onDismissStoryBanner={() => setShowStoryBanner(false)}
          showSupportBanner={showSupportBanner}
          onOpenSupportBanner={() => setShowSupportBanner(true)}
          onDismissSupportBanner={() => setShowSupportBanner(false)}
        />
      );
    }

    return (
      <AuthPanel
        onAuthenticated={setSession}
        initialMode={authMode}
        onBack={() => setAuthMode("landing")}
      />
    );
  }

  if (selected === "inicio") {
    return (
      <LandingPage
        onSignIn={() => setSelected("descobrir")}
        onSignUp={() => setSelected("perfil")}
        authenticated
        onDiscover={() => setSelected("descobrir")}
        onProfile={() => setSelected("perfil")}
        onSignOut={() => void signOut()}
        showStoryBanner={showStoryBanner}
        onOpenStoryBanner={() => setShowStoryBanner(true)}
        onDismissStoryBanner={() => setShowStoryBanner(false)}
        showSupportBanner={showSupportBanner}
        onOpenSupportBanner={() => setShowSupportBanner(true)}
        onDismissSupportBanner={() => setShowSupportBanner(false)}
      />
    );
  }

  return (
    <div className={`${styles.app} member-app`}>
      <header className={`${styles.topbar} member-topbar`}>
        <Button
          appearance="subtle"
          className={`${styles.brand} member-home-link`}
          aria-label="Divide Casa Comigo: abrir página principal"
          onClick={() => {
            setSelected("inicio");
            setProfileSavedNotice(false);
          }}
        >
          <div className={styles.brandMark}><Home24Regular /></div>
          <Text className={styles.brandName} size={400}>Divide Casa Comigo</Text>
        </Button>
        <div className={styles.topActions}>
          <NotificationsBell
            session={session}
            onUnreadCountChange={setUnreadNotifications}
            onOpenNotification={(notification: AppNotification) => {
              setSelected("matches");
              setConversationMatchId(notification.resourceType === "match" ? notification.resourceId : null);
              setNotificationGroupId(notification.resourceType === "group" ? notification.resourceId : null);
            }}
          />
          <div className="member-account">
            <ProfileAvatar name={session.user.email ?? "Utilizador"} photoPath={ownPhotoPath} size={32} />
            <Text className="member-email" size={300}>{session.user.email}</Text>
          </div>
          <Button className="member-signout" appearance="secondary" size="small" onClick={() => void signOut()}>Sair</Button>
        </div>
      </header>

      <div className={`${styles.layout} member-layout`}>
        <main className="member-main">
          <section className={`${styles.heading} member-heading`}>
            <Text className={styles.eyebrow}>Um bom começo para partilhar casa</Text>
            <h1 className={styles.title}>
              {currentLabel}<span className="member-heading-comma">,</span> <em>ao teu ritmo.</em>
            </h1>
            <p className={styles.subtitle}>Pessoas, espaços e rotinas que podem combinar com a tua próxima casa.</p>
          </section>

          <div className="member-tabs-wrap">
            <TabList
              className={styles.nav}
              selectedValue={selected}
              onTabSelect={(_, data) => {
                setConversationMatchId(null);
                setNotificationGroupId(null);
                setProfileSavedNotice(false);
                setSelected(String(data.value));
              }}
              aria-label="Navegação principal"
              vertical={false}
            >
              {navItems.map((item) => (
                <Tab
                  key={item.value}
                  value={item.value}
                  className={item.value === "descobrir" ? "member-discover-tab" : undefined}
                  icon={item.value === "perfil"
                    ? <ProfileAvatar name={session.user.email ?? "Perfil"} photoPath={ownPhotoPath} size={24} />
                    : item.icon}
                >
                  {item.label}
                </Tab>
              ))}
            </TabList>
          </div>

          {profileSavedNotice && selected === "descobrir" && (
            <MessageBar intent="success" className="profile-saved-notice">
              <MessageBarBody>Perfil guardado. Já podes continuar a descobrir pessoas na tua zona.</MessageBarBody>
            </MessageBar>
          )}

          {selected === "descobrir" && (
            <DiscoveryView
              session={session}
              onEditProfile={() => setSelected("perfil")}
              onOpenConversation={(matchId) => {
                setConversationMatchId(matchId);
                setSelected("matches");
              }}
            />
          )}
          {selected === "matches" && (
            <MatchesView
              session={session}
              initialMatchId={conversationMatchId}
              initialGroupId={notificationGroupId}
            />
          )}
          {selected === "perfil" && (
            <>
              <ProfileEditor
                session={session}
                onPhotoPathChange={updateOwnPhotoPath}
                onSaved={() => {
                  setSelected("descobrir");
                  setProfileSavedNotice(true);
                }}
              />
              <BlockedProfiles session={session} />
            </>
          )}
          {selected === "casas" && (
            <>
              <Card className={styles.housingHero}>
                <div className={styles.housingHeroInner}>
                  <div className={styles.housingHeroCopy}>
                    <Text className={styles.housingEyebrow}>Pesquisas externas</Text>
                    <h2 className={styles.housingTitle}>Primeiro o lugar. Depois, a vida em comum.</h2>
                    <p className={styles.housingText}>Abre a busca oficial do Idealista e confirma diretamente as fotos, disponibilidade, preço e contacto do imóvel.</p>
                    <div className={styles.housingActions}>
                      <Button appearance="primary" onClick={() => window.open("https://www.idealista.pt/arrendar-casas/", "_blank", "noopener,noreferrer")}>Pesquisar no Idealista</Button>
                      <Button appearance="secondary" onClick={() => setSelected("descobrir")}>Encontrar companhia</Button>
                    </div>
                  </div>
                  <div className={styles.housingVisual} role="img" aria-label="Pessoa num espaço acolhedor">
                    <div className={styles.housingVisualLabel}>Ideal para começar uma casa nova</div>
                  </div>
                </div>
              </Card>

              <div className={styles.housingSearchBar}>
                <div className={styles.housingSearchField}><span className={styles.housingSearchLabel}>Localização</span><span className={styles.housingSearchValue}>Portugal inteiro</span></div>
                <div className={styles.housingSearchField}><span className={styles.housingSearchLabel}>Tipo de busca</span><span className={styles.housingSearchValue}>Casas para arrendar</span></div>
                <Button appearance="primary" onClick={() => window.open("https://www.idealista.pt/arrendar-casas/", "_blank", "noopener,noreferrer")}>Pesquisar</Button>
              </div>

              <h2 className={styles.sectionTitle}>Explora uma zona</h2>
              <div className={styles.housingGrid}>
                {[
                  { city: "Lisboa", path: "lisboa", text: "Lisboa e arredores" },
                  { city: "Porto", path: "porto", text: "Porto e Grande Porto" },
                  { city: "Coimbra", path: "coimbra", text: "Coimbra e região" },
                ].map((area) => (
                  <Card key={area.path} className={styles.housingSearchCard}>
                    <div>
                      <Text className={styles.housingCity} weight="semibold">{area.city}</Text>
                      <p className={styles.housingCardText}>{area.text}</p>
                    </div>
                    <Button
                      appearance="subtle"
                      onClick={() => window.open(`https://www.idealista.pt/arrendar-casas/${area.path}/`, "_blank", "noopener,noreferrer")}
                    >
                      Ver casas disponíveis
                    </Button>
                  </Card>
                ))}
              </div>
              <p className={styles.externalNote}>Conteúdo externo: os anúncios, disponibilidade, preços e contacto são geridos pelo Idealista.</p>
            </>
          )}
          {selected === "favoritos" && (
            <Card className={styles.profileCard}>
              <Text weight="semibold">Ainda não tens favoritos guardados.</Text>
              <p>Quando tiveres casas ou perfis para guardar, ficam disponíveis aqui.</p>
              <Button appearance="primary" onClick={() => setSelected("casas")}>Explorar casas</Button>
            </Card>
          )}
        </main>

        <aside className="member-sidebar">
          {selected === "descobrir" && (
            <Card className={`${styles.sideCard} member-profile-prompt`}>
              <h2 className={styles.sideTitle}>Completa o teu perfil</h2>
              <p className={styles.sideText}>Adiciona as tuas preferências para encontrares pessoas mais compatíveis.</p>
              <Button appearance="secondary" onClick={() => setSelected("perfil")}>Editar perfil</Button>
            </Card>
          )}
          <Card className={styles.sideCard}>
            <h2 className={styles.sideTitle}><Location24Regular /> A tua privacidade primeiro</h2>
            <p className={styles.sideText}>A localização só é pedida quando escolhes configurar a tua área. Podes usar uma referência manual em vez de GPS.</p>
          </Card>
          <MessageBar className={styles.status} intent={apiError ? "error" : apiIdentity ? "success" : "warning"}>
            <MessageBarBody>
              {apiError
                ? `Sessão Supabase iniciada, mas a API não a validou: ${apiError}`
                : apiIdentity
                  ? "Sessão Supabase ativa e validada pela API local."
                  : hasSupabasePublicConfig
                    ? "A validar a sessão na API local…"
                    : "Configura services/web/.env.local para ligar ao Supabase local."}
            </MessageBarBody>
          </MessageBar>
          <p className={styles.footer}>A localização exata nunca é apresentada a outros utilizadores.</p>
        </aside>
      </div>
    </div>
  );
}
