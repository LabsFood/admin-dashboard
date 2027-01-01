/* Ce que la console lit et envoie existe bien dans le contrat de l'API.

   Les types écrits à la main gardent ce que le contrat ne dit pas (valeurs possibles,
   `null`, commentaires) : ici, on vérifie leurs champs contre `schema.gen.ts`, écrit
   depuis l'API. Un champ renommé ou retiré côté API casse `npm run typecheck` sur la
   ligne du type, au lieu d'afficher un blanc à l'écran. */

import type * as admin from "./admin";
import type * as aiUsage from "./ai-usage";
import type * as attention from "./attention";
import type * as bankAccounts from "./bank-accounts";
import type * as bookings from "./bookings";
import type * as catalog from "./catalog";
import type * as chefs from "./chefs";
import type * as clientOverview from "./client-overview";
import type * as codes from "./codes";
import type * as contact from "./contact";
import type * as formules from "./formules";
import type * as messaging from "./messaging";
import type * as moderation from "./moderation";
import type * as money from "./money";
import type * as paymentIncidents from "./payment-incidents";
import type * as payouts from "./payouts";
import type * as photos from "./photos";
import type * as protection from "./protection";
import type * as quotes from "./quotes";
import type * as series from "./series";
import type * as sessionInvoices from "./session-invoices";
import type * as signalements from "./signalements";
import type * as subscriptionInvoices from "./subscription-invoices";
import type * as types from "./types";
import type * as urssaf from "./urssaf";
import type { Reponse, Schemas } from "./schema.gen";

/** `true`, ou les champs que l'API ne connaît pas. `NonDecrits` : envoyés, mais absents du contrat. */
type Lus<Ecran, Api, NonDecrits extends keyof Ecran = never> = [
  Exclude<keyof Ecran, keyof NonNullable<Api> | NonDecrits>,
] extends [never]
  ? true
  : Exclude<keyof Ecran, keyof NonNullable<Api> | NonDecrits>;

type Verifies<T extends Record<string, true>> = T;

export type Contrat = Verifies<{
  /* admin.ts */
  ClientInvitation: Lus<admin.ClientInvitation, Schemas["ClientInvitationDto"]>;
  OpenApplicationInput: Lus<admin.OpenApplicationInput, Schemas["CreateChefApplicationByAdminDto"]>;
  Invitation: Lus<admin.Invitation, Reponse<"POST /admin/chef-users/{id}/resend-invitation">>;
  CesuFeeSetting: Lus<admin.CesuFeeSetting, Reponse<"GET /admin/settings/cesu-fee">>;
  ChefTierRule: Lus<admin.ChefTierRule, Reponse<"GET /admin/settings/chef-tiers">["rules"]["tier_1"]>;
  ChefTierNames: Lus<admin.ChefTierNames, Reponse<"GET /admin/settings/chef-tiers">>;
  TierPrice: Lus<admin.TierPrice, Schemas["TierPriceDto"]>;
  TierGrid: Lus<admin.TierGrid, Schemas["ChefTierGridDto"]>;
  DeletedUser: Lus<admin.DeletedUser, Schemas["DeletedUserDto"]>;
  ReheatModeSetting: Lus<admin.ReheatModeSetting, Reponse<"GET /referentials/reheat-modes">>;
  AisleSetting: Lus<admin.AisleSetting, Reponse<"GET /referentials/aisles">>;
  RecipeProfileSetting: Lus<admin.RecipeProfileSetting, Reponse<"GET /referentials/recipe-profiles">>;
  /* ai-usage.ts */
  UnlinkedName: Lus<aiUsage.UnlinkedName, Reponse<"GET /admin/recipe-imports/unlinked-names">[number]>;
  UnlinkedAiResult: Lus<aiUsage.UnlinkedAiResult, Reponse<"POST /admin/recipe-imports/unlinked-names/create-with-ai">>;
  /* attention.ts */
  AdminAttention: Lus<attention.AdminAttention, Reponse<"GET /admin/attention">>;
  /* bank-accounts.ts */
  AdminBankAccount: Lus<bankAccounts.AdminBankAccount, Reponse<"GET /admin/chefs/{id}/bank-account">>;
  RevealedBankAccount: Lus<bankAccounts.RevealedBankAccount, Reponse<"GET /admin/chefs/{id}/bank-account/reveal">>;
  /* bookings.ts */
  ShoppingList: Lus<bookings.ShoppingList, Reponse<"POST /admin/bookings/{id}/shopping-list/regenerate">>;
  CancellationTerms: Lus<bookings.CancellationTerms, Reponse<"GET /admin/bookings/{id}/cancellation-terms">>;
  BookingCounts: Lus<bookings.BookingCounts, Reponse<"GET /admin/bookings/counts">>;
  AdminBookingPatch: Lus<bookings.AdminBookingPatch, Schemas["AdminUpdateBookingDto"]>;
  MissionShoppingList: Lus<bookings.MissionShoppingList, Reponse<"GET /chef-missions/{id}/shopping-list">>;
  BookingSupplements: Lus<bookings.BookingSupplements, Reponse<"GET /admin/settings/booking-supplements">>;
  EatBefore: Lus<bookings.EatBefore, Reponse<"GET /chef-missions/{id}/conservation">["dishes"][number]["eatBefore"]>;
  ConservationSheet: Lus<bookings.ConservationSheet, Reponse<"GET /chef-missions/{id}/conservation">>;
  FridgeAlert: Lus<bookings.FridgeAlert, Reponse<"GET /admin/settings/fridge-alert">>;
  BookingMeal: Lus<bookings.BookingMeal, Reponse<"GET /admin/bookings">["data"][number]["meals"][number], "allergensSnapshot" | "pinnedAt">;
  Booking: Lus<bookings.Booking, Reponse<"POST /admin/bookings">, "allergyCheck" | "allergyCheckReasons" | "allergyConflicts" | "cancellationCharge" | "contract" | "formule" | "frozenSince" | "groceriesAmountCents" | "groceriesValidatedAt" | "menuFrozen" | "pendingReschedule" | "request" | "rescheduleAllowance" | "rescheduleHistory" | "series" | "shoppingList" | "shoppingReminders" | "withdrawal">;
  MissionLine: Lus<bookings.MissionLine, Reponse<"GET /chef-missions/{id}/shopping-list">["groups"][number]["lines"][number], "optional">;
  GroceriesSetting: Lus<bookings.GroceriesSetting, Schemas["GroceriesDto"], "updatedAt">;
  /* catalog.ts */
  Ingredient: Lus<catalog.Ingredient, Schemas["IngredientDto"]>;
  CatalogIngredientInput: Lus<catalog.CatalogIngredientInput, Schemas["UpdateCatalogIngredientDto"]>;
  Propagation: Lus<catalog.Propagation, Reponse<"POST /admin/ingredients/import">["propagation"]>;
  IngredientImpact: Lus<catalog.IngredientImpact, Reponse<"GET /admin/ingredients/{id}/impact">>;
  IngredientWrite: Lus<catalog.IngredientWrite, Reponse<"PATCH /admin/ingredients/{id}">>;
  ImportReport: Lus<catalog.ImportReport, Reponse<"POST /admin/ingredients/import">>;
  Step: Lus<catalog.Step, Schemas["StepDto"]>;
  Reheating: Lus<catalog.Reheating, Schemas["ReheatingDto"]>;
  Storage: Lus<catalog.Storage, Schemas["StorageDto"]>;
  MealInput: Lus<catalog.MealInput, Schemas["UpdateMealDto"]>;
  LabsFoodMenuInput: Lus<catalog.LabsFoodMenuInput, Schemas["CreateLabsFoodMenuDto"]>;
  IngredientSeasonReview: Lus<catalog.IngredientSeasonReview, Reponse<"GET /admin/ingredients">["seasonReview"]>;
  AiCompletion: Lus<catalog.AiCompletion, Reponse<"POST /admin/ingredients/complete-with-ai">>;
  IngredientDish: Lus<catalog.IngredientDish, Reponse<"GET /admin/ingredients/{id}/dishes">["data"][number]>;
  CatalogIngredient: Lus<catalog.CatalogIngredient, Reponse<"GET /admin/ingredients">["data"][number], "chefProfileId" | "createdByUserId" | "mergedIntoId" | "reviewedByUserId">;
  Meal: Lus<catalog.Meal, Schemas["MealResponseDto"], "allergensVerifiedAt" | "classification" | "declaredDiets" | "equipment" | "profiles" | "recipeVersion" | "seasonsOverride">;
  LabsFoodMenu: Lus<catalog.LabsFoodMenu, Reponse<"GET /admin/menus">[number], "dishIds">;
  MenuWeek: Lus<catalog.MenuWeek, Reponse<"GET /admin/menu-weeks">[number], "endDate" | "mealIds" | "startDate" | "status">;
  /* chefs.ts */
  ChefClientOrigin: Lus<chefs.ChefClientOrigin, Reponse<"GET /admin/chefs/{id}/own-clients">[number]>;
  AdminChef: Lus<chefs.AdminChef, Reponse<"GET /admin/chefs">["data"][number], "legalIdentityComplete" | "pendingDocuments" | "blockedAt" | "blockedReason">;
  /* client-overview.ts */
  ClientTodo: Lus<clientOverview.ClientTodo, Reponse<"GET /admin/clients/{id}/overview">["todo"][number]>;
  ClientPayment: Lus<clientOverview.ClientPayment, Reponse<"GET /admin/clients/{id}/overview">["payments"][number]>;
  ClientOverview: Lus<clientOverview.ClientOverview, Reponse<"GET /admin/clients/{id}/overview">>;
  /* codes.ts */
  NewPromoCode: Lus<codes.NewPromoCode, Schemas["CreatePromoCodeDto"]>;
  PromoStats: Lus<codes.PromoStats, Reponse<"GET /admin/promo-codes/stats">>;
  GiftCardStats: Lus<codes.GiftCardStats, Reponse<"GET /admin/gift-cards/stats">>;
  /* contact.ts */
  ContactReply: Lus<contact.ContactReply, Reponse<"POST /admin/contact-messages/{id}/reply">["replies"][number]>;
  ContactMessage: Lus<contact.ContactMessage, Reponse<"GET /admin/contact-messages">["data"][number]>;
  /* formules.ts */
  ChefFormule: Lus<formules.ChefFormule, Reponse<"GET /admin/service-offers">[number]>;
  ChefFormuleInput: Lus<formules.ChefFormuleInput, Schemas["AdminCreateServiceOfferDto"]>;
  FormulesSummary: Lus<formules.FormulesSummary, Reponse<"GET /admin/service-offers/summary">>;
  /* messaging.ts */
  Attachment: Lus<messaging.Attachment, Reponse<"POST /admin/conversations/support">["lastMessage"]["attachments"][number]>;
  AdminMessage: Lus<messaging.AdminMessage, Reponse<"GET /admin/conversations">["data"][number]["lastMessage"]>;
  Party: Lus<messaging.Party, Reponse<"GET /admin/conversations">["data"][number]["client"]>;
  AdminConversation: Lus<messaging.AdminConversation, Reponse<"GET /admin/conversations">["data"][number]>;
  MessagePage: Lus<messaging.MessagePage, Reponse<"GET /admin/conversations/{id}/messages">>;
  /* moderation.ts */
  ModerationInput: Lus<moderation.ModerationInput, Schemas["ModerationDto"]>;
  /* money.ts */
  CesuPayment: Lus<money.CesuPayment, Schemas["CesuPaymentDto"]>;
  CommissionDebit: Lus<money.CommissionDebit, Schemas["CommissionDebitDto"]>;
  RunDueResult: Lus<money.RunDueResult, Schemas["RunDueInvoicesResultDto"]>;
  InvoiceBackfillResult: Lus<money.InvoiceBackfillResult, Schemas["PaymentInvoiceBackfillResultDto"]>;
  UrssafLink: Lus<money.UrssafLink, Reponse<"GET /admin/urssaf-links">[number]>;
  RevealedDossier: Lus<money.RevealedDossier, Reponse<"GET /admin/urssaf-links/{id}/dossier">>;
  ChefTransaction: Lus<money.ChefTransaction, Reponse<"GET /admin/chefs/{id}/transactions">["transactions"][number]>;
  ChefTransactions: Lus<money.ChefTransactions, Reponse<"GET /admin/chefs/{id}/transactions">>;
  CollectResult: Lus<money.CollectResult, Reponse<"POST /admin/chefs/{id}/commissions/collect">>;
  AttestationProvider: Lus<money.AttestationProvider, Schemas["FiscalAttestationProviderDto"]>;
  AttestationIssuer: Lus<money.AttestationIssuer, Schemas["FiscalAttestationIssuerDto"]>;
  Attestation: Lus<money.Attestation, Schemas["FiscalAttestationDto"]>;
  CommissionInvoice: Lus<money.CommissionInvoice, Schemas["CommissionInvoiceDto"], "appliedToInvoiceId" | "creditReason" | "kind" | "refundedAt">;
  UrssafPayment: Lus<money.UrssafPayment, Reponse<"GET /admin/urssaf-payments">[number], "lines" | "reprise">;
  /* payment-incidents.ts */
  PaymentIncident: Lus<paymentIncidents.PaymentIncident, Reponse<"GET /admin/payment-incidents">["items"][number]>;
  PaymentIncidents: Lus<paymentIncidents.PaymentIncidents, Reponse<"GET /admin/payment-incidents">>;
  /* payouts.ts */
  PayoutsSummary: Lus<payouts.PayoutsSummary, Reponse<"GET /admin/payouts/summary">, "nextChefProfileId">;
  /* photos.ts */
  AvatarResponse: Lus<photos.AvatarResponse, Reponse<"DELETE /admin/users/{id}/avatar">>;
  /* protection.ts */
  Protection: Lus<protection.Protection, Reponse<"GET /admin/protection">>;
  HeldApplication: Lus<protection.HeldApplication, Reponse<"GET /admin/held-applications">["data"][number]>;
  BlockedAccount: Lus<protection.BlockedAccount, Reponse<"GET /admin/blocked-accounts">["data"][number]>;
  /* quotes.ts */
  Quote: Lus<quotes.Quote, Reponse<"GET /admin/quotes">[number]>;
  QuotePatch: Lus<quotes.QuotePatch, Schemas["UpdateQuoteAdminDto"]>;
  OfferInput: Lus<quotes.OfferInput, Schemas["CreateQuoteOfferDto"]>;
  PricingRules: Lus<quotes.PricingRules, Reponse<"GET /pricing-rules">>;
  Commission: Lus<quotes.Commission, Reponse<"GET /admin/settings/commission">>;
  QuoteOffer: Lus<quotes.QuoteOffer, Reponse<"GET /admin/quotes/{id}">["offers"][number], "allergy" | "dishes" | "htCents" | "vatCents" | "vatRateBps">;
  /* series.ts */
  SeriesDate: Lus<series.SeriesDate, Reponse<"GET /admin/clients/{id}/booking-series">["data"][number]["dates"][number]>;
  BookingSeries: Lus<series.BookingSeries, Reponse<"GET /admin/clients/{id}/booking-series">["data"][number]>;
  /* session-invoices.ts */
  SessionInvoice: Lus<sessionInvoices.SessionInvoice, Reponse<"GET /admin/bookings/{id}/session-invoice">["invoice"]>;
  SessionInvoiceState: Lus<sessionInvoices.SessionInvoiceState, Reponse<"GET /admin/bookings/{id}/session-invoice">>;
  MissingSessionInvoice: Lus<sessionInvoices.MissingSessionInvoice, Reponse<"GET /admin/session-invoices/missing">[number]>;
  /* signalements.ts */
  BookingIssue: Lus<signalements.BookingIssue, Reponse<"GET /admin/bookings/issues">["data"][number]>;
  /* subscription-invoices.ts */
  SubscriptionInvoiceItem: Lus<subscriptionInvoices.SubscriptionInvoiceItem, Reponse<"GET /admin/subscription-invoices">["items"][number]>;
  SubscriptionInvoices: Lus<subscriptionInvoices.SubscriptionInvoices, Reponse<"GET /admin/subscription-invoices">>;
  /* types.ts */
  Me: Lus<types.Me, Reponse<"GET /me">>;
  AdminClientRow: Lus<types.AdminClientRow, Schemas["AdminClientListItemDto"]>;
  ClientActivity: Lus<types.ClientActivity, Schemas["ClientActivityDto"]>;
  ClientCounts: Lus<types.ClientCounts, Schemas["ClientCountsDto"]>;
  ChefApplicationCounts: Lus<types.ChefApplicationCounts, Reponse<"GET /admin/chef-applications/counts">>;
  ChefApplicationDocument: Lus<types.ChefApplicationDocument, Reponse<"GET /admin/chef-applications/{id}">["documents"][number]>;
  ClientProfile: Lus<types.ClientProfile, Schemas["AdminClientDto"], "createdAt" | "updatedAt">;
  ChefApplicationRow: Lus<types.ChefApplicationRow, Reponse<"GET /admin/chef-applications">["data"][number], "isVerified">;
  ChefApplicationDetail: Lus<types.ChefApplicationDetail, Reponse<"GET /admin/chef-applications/{id}">, "isVerified" | "refusal">;
  /* urssaf.ts */
  Montant: Lus<urssaf.Montant, Reponse<"GET /admin/urssaf/overview">["requests"]["amount"]>;
  DernierAppel: Lus<urssaf.DernierAppel, Reponse<"GET /admin/urssaf/clients">["items"][number]["lastCall"]>;
  UrssafOverview: Lus<urssaf.UrssafOverview, Reponse<"GET /admin/urssaf/overview">>;
  UrssafClient: Lus<urssaf.UrssafClient, Reponse<"GET /admin/urssaf/clients">["items"][number]>;
  Verification: Lus<urssaf.Verification, Reponse<"GET /admin/urssaf/clients/{userId}/check">>;
  UrssafDemande: Lus<urssaf.UrssafDemande, Reponse<"GET /admin/urssaf/requests">["items"][number]>;
  UrssafAppel: Lus<urssaf.UrssafAppel, Reponse<"GET /admin/urssaf/requests/{paymentId}">["calls"][number]>;
  Evenement: Lus<urssaf.Evenement, Reponse<"GET /admin/urssaf/requests/{paymentId}">["history"][number]>;
}>;
