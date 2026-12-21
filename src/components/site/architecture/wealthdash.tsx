import { Box, Chips, Steps, Wire, Zone } from "./parts";

/** Web, phone and widget, all typed from one schema in the middle */
export function WealthDashArchitecture() {
  return (
    <div className="arch-flow">
      <Zone name="Clients · typed from the schema · i18n">
        <div className="grid gap-3 md:grid-cols-3">
          <Box
            title="Web dashboard"
            tech="React 19 · Vite · Tailwind v4 · PWA"
            tone="--wd"
          >
            <div className="arch-tiles" aria-hidden>
              <i data-tile="a">Net worth</i>
              <i data-tile="b">Cash flow</i>
              <i>Budgets</i>
              <i>Goals</i>
            </div>
            <p className="arch-note">
              Drag-and-drop grid · offline with Workbox
            </p>
          </Box>
          <Box
            title="Mobile app"
            tech="Expo · React Native · iOS and Android"
            tone="--wd"
          >
            <div className="arch-receipt" aria-hidden>
              <i />
              <i />
              <i />
              <b>coffee · 4.50</b>
              <span className="arch-scan" />
            </div>
            <p className="arch-note">ML Kit reads it on the device</p>
          </Box>
          <Box title="Home-screen widgets" tech="WidgetKit · Swift" tone="--wd">
            <div className="arch-widget" aria-hidden>
              <span>Net worth</span>
              <span className="arch-bars">
                {[38, 46, 42, 58, 64, 72, 86].map((height, i) => (
                  <i
                    key={i}
                    style={{
                      height: `${height}%`,
                      animationDelay: `${i * 0.12}s`,
                    }}
                  />
                ))}
              </span>
            </div>
            <p className="arch-note">Loads at once, no app start</p>
          </Box>
        </div>
      </Zone>

      <Wire flow="both" label="Apollo Client · hooks from GraphQL Codegen" />

      <Box
        strong
        title="wealthdash-api"
        tech="NestJS · Apollo Server · Express 5 · code-first schema.gql"
        tone="--wd"
      >
        <div className="grid gap-3 md:grid-cols-[auto_1fr] md:items-start">
          <pre className="arch-code" aria-hidden>
            {`type Money {
  amount: Decimal!
  currency: Currency!
}`}
            <span className="arch-cursor" />
          </pre>
          <div>
            <p className="arch-note mb-2">Every request passes</p>
            <Steps
              items={[
                "Depth and complexity limits",
                "Rate limit",
                "Turnstile",
                "JWT refresh rotation",
                "OAuth · TOTP 2FA",
                "Resolver",
              ]}
            />
            <div className="mt-3">
              <Chips items={["REST billing webhooks", "Cron jobs"]} />
            </div>
          </div>
        </div>
      </Box>

      <Wire flow="both" label="Drizzle ORM · outside services" />

      <Zone name="Behind the API">
        <div className="grid gap-3 md:grid-cols-3">
          <Box title="PostgreSQL" tech="Drizzle ORM · Decimal.js" tone="--hill">
            <div className="arch-sum num" aria-hidden>
              <span className="line-through opacity-55">
                0.1 + 0.2 = 0.30000000000000004
              </span>
              <span>
                0.1 + 0.2 = 0.3 <b>✓</b>
              </span>
            </div>
            <p className="arch-note">Money stays exact</p>
          </Box>
          <Box
            title="Cron jobs"
            tech="Exchange rates · recurring transactions"
            tone="--gold"
          >
            <div className="flex items-center gap-3" aria-hidden>
              <span className="arch-clock">
                <i />
              </span>
              <Steps
                items={["EUR", "USD", "RON", "GBP", "CHF"]}
                seconds={0.7}
              />
            </div>
          </Box>
          <Box title="Financial copilot" tech="OpenAI" tone="--roof">
            <div className="arch-chat" aria-hidden>
              <span>Why did spending go up?</span>
              <span className="arch-typing">
                <i />
                <i />
                <i />
              </span>
            </div>
            <p className="arch-note">Gets finished numbers, writes the words</p>
          </Box>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Box
            title="One plan, two stores"
            tech="Paddle on the web · RevenueCat in the app stores"
            tone="--sea"
          >
            <div className="arch-merge" aria-hidden>
              <span>Paddle</span>
              <span>RevenueCat</span>
              <b>Plus</b>
            </div>
          </Box>
          <Box title="Monitoring" tech="Sentry · PostHog" tone="--sea">
            <svg viewBox="0 0 220 36" className="arch-beat" aria-hidden>
              <path d="M0 22h60l8-14 10 26 9-18 7 6h126" />
            </svg>
          </Box>
        </div>
      </Zone>
    </div>
  );
}
