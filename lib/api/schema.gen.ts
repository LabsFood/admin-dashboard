/* Écrit par `npm run types:api` depuis le contrat de l'API. Ne pas modifier à la main. */

export interface components {
    schemas: {
        AdminClientDto: {
            activity?: components["schemas"]["ClientActivityDto"];
            addressCity: unknown;
            addressPostalCode: unknown;
            addressStreet: unknown;
            allergies?: string[];
            /** Format: date-time */
            allergiesDeclaredAt?: string | null;
            allergiesNone?: boolean;
            /** @enum {string} */
            allergyCheck?: "verified" | "unverified";
            allergyCheckReasons?: string[];
            customAllergies?: string[];
            dietaryPreferences?: string[];
            dislikes?: string[];
            favorites?: string[];
            frenchTaxResidentAt: unknown;
            /** Format: date-time */
            healthConsentAt?: string | null;
            healthConsentVersion?: string | null;
            householdAdults: number;
            householdKids: number;
            /** Format: uuid */
            id: string;
            kitchenNotes?: unknown;
            spiceLevel?: unknown;
            /** @enum {string} */
            status?: "prospect" | "active" | "vip" | "inactive";
            user: components["schemas"]["AdminClientUserDto"];
            /** Format: uuid */
            userId: string;
        };
        AdminClientListItemDto: {
            activity: components["schemas"]["ClientActivityDto"];
            clientProfile: components["schemas"]["ClientProfileDto"] | null;
            user: components["schemas"]["AdminClientUserDto"];
        };
        AdminClientUserDto: {
            anonymisedAt: unknown;
            archivedEmail: unknown;
            avatarUrl: unknown;
            blockedAt: unknown;
            blockedReason: string | null;
            clerkUserId: string;
            deletedAt: unknown;
            email: string;
            fullName: unknown;
            /** Format: uuid */
            id: string;
            phone: unknown;
            retentionUntil: unknown;
            /** @enum {string} */
            role: "client" | "chef" | "admin";
        };
        AdminCreateServiceOfferDto: {
            active?: boolean;
            /** Format: uuid */
            chefProfileId: string;
            description?: unknown;
            durationMinutes?: number;
            extraPersonCents?: unknown;
            extraPortionCents?: unknown;
            includedPersons?: unknown;
            includedPortions?: unknown;
            mealsIncluded: number;
            name: string;
            priceCents: number;
            shoppingFeeCents?: number;
            shoppingIncluded?: boolean;
        };
        AdminUpdateBookingDto: {
            acknowledgedMealIds?: string[];
            addressCity?: string;
            addressLine?: string;
            addressPostalCode?: string;
            amountAfterTax?: number;
            amountTtc?: number;
            cancellationFeeWaivedReason?: string;
            /** @enum {string} */
            cancelledOnBehalfOf?: "client" | "chef";
            extraMeals?: number;
            /** Format: uuid */
            mealPlanId?: string;
            meals?: components["schemas"]["BookingMealDto"][];
            notes?: string;
            persons?: number;
            priceCents?: number;
            promoCode?: string;
            /** @enum {string} */
            rescheduleReason?: "health" | "family" | "travel" | "other";
            rescheduleReasonNote?: string;
            shoppingByClient?: boolean;
            skipReduction?: boolean;
            /** Format: date-time */
            startsAt?: string;
            /** @enum {string} */
            status?: "pending" | "confirmed" | "shopping" | "cooking" | "delivered" | "completed" | "cancelled" | "disputed";
            useGiftCard?: boolean;
        };
        AdminUserListItemDto: {
            avatarUrl: unknown;
            chefProfileId: unknown;
            clerkUserId: string;
            clientProfileId: unknown;
            /** Format: date-time */
            createdAt: string;
            email: string;
            fullName: unknown;
            /** Format: uuid */
            id: string;
            phone: unknown;
            /** @enum {string} */
            role: "client" | "chef" | "admin";
        };
        AiBudgetsDto: {
            alertPercent: number;
            global: components["schemas"]["CapsDto"];
            /** @enum {string} */
            mode: "soft" | "strict";
            postes: unknown;
        };
        AislesDto: {
            aisles: components["schemas"]["ListItemDto"][];
        };
        ApplicationAddressDto: {
            city: string;
            country?: string;
            line2?: unknown;
            postcode: string;
            street: string;
        };
        ApplicationCompanyDto: {
            /** @enum {string} */
            legalForm: "micro" | "other-company" | "not-registered";
            sap: components["schemas"]["CompanySapDto"];
            siret?: unknown;
        };
        ApplicationIdentityDto: {
            email: string;
            firstName: string;
            lastName: string;
            phone: string;
        };
        ApplyCodeDto: {
            /** Format: uuid */
            bookingId?: string;
            code: string;
        };
        ApproveApplicationDto: {
            isActive?: boolean;
            note?: string;
        };
        AttachmentRefDto: {
            fileName: string;
            uploadId: string;
        };
        BackfilledInvoiceDto: {
            invoiceNumber: string;
            /** Format: uuid */
            paymentId: string;
        };
        BackfillFailureDto: {
            code: string;
            /** Format: uuid */
            paymentId: string;
        };
        BackfillPaymentInvoicesDto: {
            dryRun?: boolean;
        };
        BlockAccountDto: {
            reason: string;
        };
        BookingMealDto: {
            /** Format: uuid */
            mealId: string;
            portions?: number;
        };
        BookingSeriesSettingsDto: {
            confirmDays: number;
            enabled: boolean;
            horizonWeeks: number;
            releaseDays: number;
            remindDays: number;
        };
        BookingSupplementsDto: {
            extraMealCents: number;
            extraPersonCents: number;
            includedPersons: number;
        };
        CapsDto: {
            day?: number;
            month?: number;
            rolling7d?: number;
            rolling24h?: number;
            rolling30d?: number;
            rolling365d?: number;
            week?: number;
            year?: number;
        };
        CatalogIngredientDto: {
            aisle?: string;
            aliases?: string[];
            allergens?: ("gluten" | "crustaceans" | "eggs" | "fish" | "peanuts" | "soy" | "milk" | "nuts" | "celery" | "mustard" | "sesame" | "sulphites" | "lupin" | "molluscs")[];
            allergensNone?: boolean;
            diets?: ("vegetarian" | "vegan" | "no-pork" | "pescetarian" | "gluten-free" | "lactose-free")[];
            isBasic?: boolean;
            name: string;
            seasonMonths?: number[];
        };
        CesuFeeByTierDto: {
            tier_1?: number;
            tier_2?: number;
            tier_3?: number;
            tier_4?: number;
        };
        CesuFeeDto: {
            byTier: components["schemas"]["CesuFeeByTierDto"];
            defaultBps: number;
        };
        CesuPaymentDto: {
            adminOverride: boolean;
            amountTtc: number;
            /** Format: uuid */
            bookingId: string;
            bookingReference?: unknown;
            chefDisplayName?: unknown;
            clientName?: unknown;
            clientProofRef?: unknown;
            /** Format: date-time */
            confirmedAt?: string | null;
            currency: string;
            /** Format: date-time */
            declaredAt: string;
            /** @enum {string|null} */
            issuer?: "pluxee" | "edenred" | "up" | "bimpli" | "domiserve" | "other" | null;
            /** @enum {string} */
            medium: "ecesu" | "cesu_paper";
            /** Format: uuid */
            paymentId: string;
            /** @enum {string} */
            paymentStatus: "pending" | "succeeded" | "paid" | "failed" | "refunded" | "partially_refunded";
            /** Format: date-time */
            proofUploadedAt?: string | null;
            rejectionReason?: unknown;
            /** @enum {string} */
            settlementStatus: "declared" | "confirmed" | "rejected";
        };
        ChefProfileDto: {
            bio?: unknown;
            city?: unknown;
            displayName: string;
            /** Format: uuid */
            id: string;
            isActive: boolean;
            isVerified: boolean;
            languages: string[];
            serviceRadiusKm: number;
            /** @enum {string} */
            tier: "tier_1" | "tier_2" | "tier_3" | "tier_4";
            tierLabel?: string;
            /** Format: uuid */
            userId: string;
        };
        ChefTierGridDto: {
            active: boolean;
            subscriptionVatRateBps: number;
            tiers: components["schemas"]["GridTiersDto"];
            welcome: components["schemas"]["WelcomeDto"];
        };
        ChefTierLabelsDto: {
            tier_1: string;
            tier_2: string;
            tier_3: string;
            tier_4: string;
        };
        ChefTiersDto: {
            labels: components["schemas"]["ChefTierLabelsDto"];
        };
        ClientActivityDto: {
            lastSessionAt: unknown;
            sessionsCount: number;
        };
        ClientCountsDto: {
            all: number;
            archived: number;
            booked: number;
            dormant: number;
            never: number;
        };
        ClientInvitationDto: {
            delivered: boolean;
            /** Format: date-time */
            expiresAt: string;
            sentTo: string;
            userId: string;
        };
        ClientProfileDto: {
            addressCity: unknown;
            addressPostalCode: unknown;
            addressStreet: unknown;
            allergies?: string[];
            /** Format: date-time */
            allergiesDeclaredAt?: string | null;
            allergiesNone?: boolean;
            /** @enum {string} */
            allergyCheck?: "verified" | "unverified";
            allergyCheckReasons?: string[];
            customAllergies?: string[];
            dietaryPreferences?: string[];
            dislikes?: string[];
            favorites?: string[];
            frenchTaxResidentAt: unknown;
            /** Format: date-time */
            healthConsentAt?: string | null;
            healthConsentVersion?: string | null;
            householdAdults: number;
            householdKids: number;
            /** Format: uuid */
            id: string;
            kitchenNotes?: unknown;
            spiceLevel?: unknown;
            /** @enum {string} */
            status?: "prospect" | "active" | "vip" | "inactive";
            /** Format: uuid */
            userId: string;
        };
        CodesOnlineDto: {
            giftCards: boolean;
            promo: boolean;
            referral: boolean;
        };
        CollectCommissionsDto: {
            commissionIds: string[];
        };
        CommissionDebitDto: {
            amountTtcCents: number;
            attemptNumber: number;
            /** Format: date-time */
            clawbackWindowEndsAt?: string | null;
            failureReason?: unknown;
            /** Format: uuid */
            id: string;
            /** Format: date-time */
            initiatedAt?: string | null;
            /** Format: date-time */
            settledAt?: string | null;
            /** @enum {string} */
            status: "pending" | "processing" | "succeeded" | "failed" | "canceled" | "reversed";
        };
        CommissionInvoiceDto: {
            amountHtCents: number;
            amountTtcCents: number;
            amountVatCents: number;
            chefDisplayName?: unknown;
            /** Format: uuid */
            chefProfileId: string;
            /** @enum {string} */
            collectionMethod: "stripe_application_fee" | "sepa_direct_debit";
            commissionsCount: number;
            debits: components["schemas"]["CommissionDebitDto"][];
            /** Format: uuid */
            id: string;
            invoiceNumber: string;
            /** Format: date-time */
            issuedAt: string;
            /** @enum {string} */
            paymentMethod: "cb" | "avance_immediate" | "cesu";
            /** Format: date-time */
            periodEnd?: string | null;
            /** Format: date-time */
            periodStart?: string | null;
            rateBps: number;
            /** @enum {string} */
            status: "issued" | "settled" | "written_off";
            vatRateBps: number;
        };
        CompanySapDto: {
            cooperativeName?: unknown;
            declarationNumber?: unknown;
            /** @enum {string} */
            path: "type-a" | "type-b";
        };
        ContentRefDto: {
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            kind: "dish" | "menu";
        };
        ContractConsentsDto: {
            cgv?: boolean;
            deboursMandate?: boolean;
            earlyExecution?: boolean;
            version: string;
        };
        CorrectUrssafDossierDto: {
            address: components["schemas"]["UrssafDossierAddressDto"];
            basedOn: string;
            birthCommuneCode?: unknown;
            birthCommuneName?: unknown;
            birthCountryCode: string;
            birthDate: string;
            birthDepartmentCode?: unknown;
            birthName: string;
            /** @enum {string} */
            civility: "M" | "F";
            clientAgreed?: boolean;
            email: string;
            firstNames: string;
            mobilePhone: string;
            usageName?: unknown;
        };
        CreateAttachmentUploadDto: {
            /** @enum {string} */
            mimeType: "application/pdf" | "image/jpeg" | "image/png" | "image/webp";
            sizeBytes: number;
        };
        CreateChefApplicationByAdminDto: {
            address: components["schemas"]["ApplicationAddressDto"];
            company: components["schemas"]["ApplicationCompanyDto"];
            identity: components["schemas"]["ApplicationIdentityDto"];
            interventionZones: components["schemas"]["InterventionZoneDto"][];
            referralCode?: string;
            workAuthorization: components["schemas"]["WorkAuthorizationDto"];
        };
        CreateImportDto: {
            /** @enum {string} */
            sourceType: "file" | "text" | "url" | "title";
            text?: string;
            title?: string;
            uploadIds?: string[];
            url?: string;
        };
        CreateLabsFoodMenuDto: {
            dishIds?: string[];
            /** @enum {string} */
            period?: "week" | "month";
            pitch?: unknown;
            shoppingIncluded?: boolean;
            /** @enum {string} */
            status?: "draft" | "published" | "archived";
            title: string;
        };
        CreateMealDto: {
            addedAllergens?: ("gluten" | "crustaceans" | "eggs" | "fish" | "peanuts" | "soy" | "milk" | "nuts" | "celery" | "mustard" | "sesame" | "sulphites" | "lupin" | "molluscs")[];
            calories?: unknown;
            /** @enum {string} */
            category?: "main" | "starter" | "soup" | "side" | "dessert" | "breakfast" | "sauce";
            /** @enum {string} */
            continent?: "africa" | "americas" | "asia" | "europe" | "middle_east";
            cookTime?: unknown;
            country?: unknown;
            customAllergens?: string[];
            customDiets?: string[];
            declaredDiets?: ("halal" | "kosher")[];
            description?: string;
            dietaryTags?: ("vegetarian" | "vegan" | "halal" | "gluten-free" | "lactose-free" | "nut-free")[];
            /** @enum {string} */
            difficulty?: "easy" | "medium" | "hard";
            equipment?: string[];
            imageUrl?: string;
            ingredients?: components["schemas"]["IngredientDto"][];
            isFeatured?: boolean;
            name: string;
            portions?: number;
            prepTime: number;
            profiles?: string[];
            reheating?: components["schemas"]["ReheatingDto"] | null;
            seasonsOverride?: number[];
            /** @enum {string} */
            status?: "draft" | "published" | "archived";
            steps?: components["schemas"]["StepDto"][];
            storage?: components["schemas"]["StorageDto"] | null;
        };
        CreateMenuWeekDto: {
            mealIds?: string[];
            weekNumber: number;
            year: number;
        };
        CreateNamesDto: {
            names: string[];
        };
        CreatePromoCodeDto: {
            /** @enum {string} */
            audience?: "new_clients" | "all_clients" | "new_chefs";
            /** Format: uuid */
            chefProfileId?: string | null;
            city?: string | null;
            code?: string;
            /** Format: date */
            endsOn?: string;
            /** @enum {string} */
            kind: "percent" | "amount" | "commission";
            maxPerPerson?: number | null;
            maxUses?: number;
            minOrderCents?: number | null;
            /** Format: date */
            startsOn?: string;
            value?: number;
        };
        CreateQuoteOfferDto: {
            clientPriceCents?: number;
            conditions?: string;
            dishIds?: string[];
            expressDishes?: components["schemas"]["ExpressDishDto"][];
            menuIds?: string[];
            netCents?: number;
            proposedDate?: string;
            proposedStartTime?: string;
            /** @enum {string} */
            proposedTimeSlot?: "morning" | "afternoon" | "evening";
            validityDays?: number;
        };
        DecideBankAccountDto: {
            /** @enum {string} */
            decision: "verify" | "reject";
            reason?: string;
        };
        DecideDocumentDto: {
            /** @enum {string} */
            decision: "valid" | "rejected";
            reason?: string;
            /** @enum {string} */
            reasonCode?: "unreadable" | "expired" | "incomplete" | "wrong-document" | "name-mismatch" | "suspected-forgery" | "other";
        };
        DecideLineDto: {
            /** @enum {string} */
            decision: "upheld" | "rejected";
            note?: string;
            upheldCents?: number;
        };
        DecideUrssafLinkDto: {
            reason?: string;
            /** @enum {string} */
            status: "active" | "refused";
        };
        DeletedUserDto: {
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            outcome: "archived";
        };
        DepositedReceiptDto: {
            /** Format: date-time */
            purchasedAt: string;
            uploadId: string;
        };
        DisputeFaultDto: {
            /** @enum {string} */
            fault: "chef" | "client" | "platform";
            note?: string;
        };
        DisputeRecoveredDto: {
            reference: string;
        };
        DocumentLinkDto: {
            /** Format: date-time */
            expiresAt: string;
            url: string;
        };
        ExpressDishDto: {
            allergens?: ("gluten" | "crustaceans" | "eggs" | "fish" | "peanuts" | "soy" | "milk" | "nuts" | "celery" | "mustard" | "sesame" | "sulphites" | "lupin" | "molluscs")[];
            description?: string;
            name: string;
        };
        FiscalAttestationDto: {
            clientEmail: string;
            /** Format: uuid */
            clientId: string;
            clientName?: unknown;
            currency: string;
            eligibleAmountCents: number;
            issuer: components["schemas"]["FiscalAttestationIssuerDto"];
            paymentsCount: number;
            platformAttestedAmountCents: number;
            providers: components["schemas"]["FiscalAttestationProviderDto"][];
            year: number;
        };
        FiscalAttestationIssuerDto: {
            address?: unknown;
            legalName: string;
            name: string;
            sapDeclarationNumber?: unknown;
            siren?: unknown;
        };
        FiscalAttestationProviderDto: {
            chefDisplayName: string;
            /** Format: uuid */
            chefProfileId: string;
            cooperativeName?: unknown;
            currency: string;
            /** @enum {string|null} */
            declarationType?: "type_a_nova" | "type_b_cooperative" | null;
            eligibleAmountCents: number;
            notes: string[];
            novaCode?: unknown;
            paymentMethods: ("cb" | "avance_immediate" | "cesu")[];
            paymentsCount: number;
            platformAttestedAmountCents: number;
            sapDeclared: boolean;
        };
        ForceSettleCesuPaymentDto: {
            proofRef: string;
        };
        FridgeAlertDto: {
            days: number;
        };
        GridTiersDto: {
            tier_1: components["schemas"]["TierPriceDto"];
            tier_2: components["schemas"]["TierPriceDto"];
            tier_3: components["schemas"]["TierPriceDto"];
        };
        GroceriesDto: {
            budgetMaxCents: number;
            instantPayoutFeeBps?: number;
            instantPayoutFeeMinCents?: number;
            minCancelNoticeMinutes?: number;
            recommendedShoppingFeeMinCents: number;
            silenceConfirms?: boolean;
        };
        GroceriesNoticeDto: {
            /** Format: date-time */
            cancelDeadline: string;
            /** Format: date-time */
            shoppingAt: string;
        };
        IgnoreNameDto: {
            name: string;
        };
        ImportIngredientsDto: {
            confirm?: boolean;
            csv: string;
        };
        ImportUploadUrlDto: {
            /** @enum {string} */
            mimeType: "application/pdf" | "image/jpeg" | "image/png" | "image/webp";
            sizeBytes: number;
        };
        IngredientDto: {
            aisle?: string;
            catalogIngredientId?: unknown;
            fixedQuantity?: boolean;
            group?: unknown;
            hiddenFromClient?: boolean;
            link?: unknown;
            name: string;
            optional?: boolean;
            precision?: unknown;
            preparation?: unknown;
            qty?: unknown;
            rawText?: unknown;
            toVerify?: boolean;
            /** @enum {string|null} */
            unit?: "g" | "kg" | "ml" | "cl" | "l" | "tsp" | "tbsp" | "piece" | "clove" | "bunch" | "slice" | "leaf" | "pinch" | "to_taste" | null;
        };
        InterventionCityDto: {
            dept: string;
            insee: string;
            name: string;
        };
        InterventionZoneDto: {
            cities: components["schemas"]["InterventionCityDto"][];
            regionCode: string;
            regionLabel: string;
            /** @enum {string} */
            scope: "region" | "cities";
        };
        IssueGiftCardDto: {
            amountCents: number;
            message?: string;
            /** Format: email */
            recipientEmail: string;
            recipientName: string;
            /** Format: date */
            sendOn?: string;
        };
        ListItemDto: {
            code: string;
            label: string;
        };
        MarkPayoutsPaidDto: {
            payoutIds: string[];
            reference?: string;
        };
        MarkUrssafTransmittedDto: {
            externalReference: string;
        };
        MealResponseDto: {
            addedAllergens: string[];
            allergens: string[];
            allergensNone: boolean;
            allergenSources: {
                [key: string]: string[];
            };
            calories: number | null;
            category: string | null;
            /** Format: uuid */
            chefProfileId: string | null;
            conditionalAllergens: string[];
            /** @enum {string|null} */
            continent: "africa" | "americas" | "asia" | "europe" | "middle_east" | null;
            cookTime: number | null;
            country: string | null;
            /** Format: date-time */
            createdAt: string;
            /** Format: uuid */
            createdByUserId: string | null;
            customAllergens: string[];
            customDiets: string[];
            description: string | null;
            dietaryTags: string[];
            /** @enum {string|null} */
            difficulty: "easy" | "medium" | "hard" | null;
            /** Format: uuid */
            id: string;
            imageUrl: string | null;
            ingredients: unknown;
            isFeatured: boolean;
            lockVersion: number;
            name: string;
            /** Format: uuid */
            offeredToChefProfileId: string | null;
            portions: number;
            prepTime: number;
            /** Format: date-time */
            publishedAt: string | null;
            readiness: unknown;
            reheating: components["schemas"]["ReheatingDto"] | null;
            /** @enum {string} */
            status: "draft" | "published" | "archived";
            steps: components["schemas"]["StepDto"][];
            storage: components["schemas"]["StorageDto"] | null;
            /** Format: date-time */
            updatedAt: string;
        };
        MeResponseDto: {
            avatarUrl: unknown;
            chefProfile: unknown;
            clerkUserId: string;
            email: string;
            fullName: unknown;
            hasPassword: boolean;
            /** Format: uuid */
            id: string;
            phone: unknown;
            /** @enum {string} */
            role: "client" | "chef" | "admin";
        };
        MergeIngredientDto: {
            /** Format: uuid */
            intoId: string;
        };
        ModerateReviewDto: {
            /** @enum {string} */
            decision: "keep" | "hide";
            note?: string;
            /** @enum {string} */
            reason?: "illicit" | "defamation" | "off_topic" | "personal_data" | "abusive";
        };
        ModerationBatchDto: {
            items: components["schemas"]["ContentRefDto"][];
            notifyChef?: boolean;
            reason: string;
            /** @enum {string} */
            reasonCode?: "allergens-incomplete" | "inappropriate-content" | "copyright" | "misleading-origin" | "not-a-real-photo" | "duplicate" | "quality" | "other";
        };
        ModerationDto: {
            notifyChef?: boolean;
            reason: string;
            /** @enum {string} */
            reasonCode?: "allergens-incomplete" | "inappropriate-content" | "copyright" | "misleading-origin" | "not-a-real-photo" | "duplicate" | "quality" | "other";
            /** @enum {string} */
            status: "suspended" | "published";
        };
        MovedSeriesDateDto: {
            /** Format: date */
            plannedOn: string;
            /** Format: date-time */
            startsAt: string;
        };
        NameFaultDto: {
            /** @enum {string} */
            fault: "chef" | "platform";
        };
        NewBookingForClientDto: {
            acknowledgedMealIds?: string[];
            addressCity?: string;
            addressLine?: string;
            addressPostalCode?: string;
            /** Format: uuid */
            clientId: string;
            consents?: components["schemas"]["ContractConsentsDto"];
            extraMeals?: number;
            /** Format: uuid */
            mealPlanId?: string;
            meals?: components["schemas"]["BookingMealDto"][];
            notes?: string;
            /** @enum {string} */
            paymentMethod?: "cb" | "avance_immediate" | "cesu";
            persons?: number;
            promoCode?: string;
            repeat?: components["schemas"]["RepeatBookingDto"];
            /** Format: uuid */
            requestId?: string;
            /** Format: uuid */
            serviceOfferId: string;
            shoppingByClient?: boolean;
            skipReduction?: boolean;
            /** Format: date-time */
            startsAt: string;
            useGiftCard?: boolean;
        };
        OfferDto: {
            /** Format: uuid */
            chefProfileId: string;
        };
        OpenSupportConversationDto: {
            userId: string;
        };
        PaginatedAdminClientsDto: {
            counts: components["schemas"]["ClientCountsDto"];
            data: components["schemas"]["AdminClientListItemDto"][];
            meta: components["schemas"]["PaginationMetaDto"];
        };
        PaginatedAdminUsersDto: {
            data: components["schemas"]["AdminUserListItemDto"][];
            meta: components["schemas"]["PaginationMetaDto"];
        };
        PaginationMetaDto: {
            hasNextPage: boolean;
            hasPreviousPage: boolean;
            limit: number;
            page: number;
            total: number;
            totalPages: number;
        };
        PatchDishPortionsDto: {
            /** Format: uuid */
            mealId: string;
            portions: number;
        };
        PatchShoppingRepliesDto: {
            replies: components["schemas"]["ShoppingReplyDto"][];
        };
        PauseSeriesDto: {
            /** Format: date */
            until: string;
        };
        PaymentInvoiceBackfillResultDto: {
            dryRun: boolean;
            failed: components["schemas"]["BackfillFailureDto"][];
            issued: components["schemas"]["BackfilledInvoiceDto"][];
            pending: number;
        };
        PhotoConfirmDto: {
            /** @enum {string} */
            contentType: "image/jpeg" | "image/png" | "image/webp";
            uploadId: string;
        };
        PhotoUploadDto: {
            /** @enum {string} */
            contentType: "image/jpeg" | "image/png" | "image/webp";
            sizeBytes: number;
        };
        PreRegisterClientDto: {
            email: string;
            firstName: string;
            lastName: string;
        };
        PutDishNotesDto: {
            reheatingNote?: unknown;
            storageNote?: unknown;
        };
        PutEatBeforeDto: {
            /** Format: date */
            date: string | null;
        };
        PutShoppingListDto: {
            lines: components["schemas"]["ShoppingLineDto"][];
        };
        ReceiptLineDto: {
            amountCents: number;
            label: string;
            receipt?: unknown;
        };
        ReceiptUploadDto: {
            /** @enum {string} */
            contentType: "image/jpeg" | "image/png" | "image/webp" | "application/pdf";
            sizeBytes: number;
        };
        RecipeImportDto: {
            allowNonEuFallback: boolean;
            betaChefProfileIds: string[];
            /** @enum {string} */
            mode: "off" | "beta" | "all";
        };
        RecipeProfilesDto: {
            profiles: components["schemas"]["ListItemDto"][];
        };
        ReferralPeriodDto: {
            bps: number;
            /** Format: date */
            from: string;
            /** @enum {string} */
            target: "clientReferee" | "clientSponsor" | "chefReferee" | "chefSponsor";
            /** Format: date */
            to: string;
        };
        ReferralRatesDto: {
            periods: components["schemas"]["ReferralPeriodDto"][];
            usual: components["schemas"]["ReferralUsualDto"];
        };
        ReferralUsualDto: {
            chefReferee: number;
            chefSponsor: number;
            clientReferee: number;
            clientSponsor: number;
        };
        ReheatingDto: {
            container?: unknown;
            minutes?: unknown;
            /** @deprecated */
            mode?: string;
            modes?: string[];
            note?: string;
            temperature?: number;
        };
        ReheatModesDto: {
            modes: components["schemas"]["ListItemDto"][];
        };
        RejectApplicationDto: {
            allowReapplyAfter?: string;
            reason: string;
            reasonCode?: string;
        };
        RepeatBookingDto: {
            /** @enum {number} */
            everyWeeks: 1 | 2 | 4;
            moved?: components["schemas"]["MovedSeriesDateDto"][];
        };
        ReplyContactMessageDto: {
            body: string;
        };
        RequestChangesDto: {
            documentTypes: ("identity" | "registration" | "residence-permit" | "renewal-receipt" | "status-proof" | "sap-declaration" | "sap-cooperative" | "rc-pro" | "haccp" | "ddpp" | "vigilance" | "sepa-mandate")[];
            message: string;
        };
        ResolveIssueDto: {
            /** @enum {string} */
            resolution: "completed" | "cancelled" | "dismissed";
        };
        ReviewBatchDto: {
            items: components["schemas"]["ContentRefDto"][];
        };
        ReviewDto: {
            note?: string;
            /** @enum {string} */
            outcome: "ok";
        };
        Routes: {
            "DELETE /admin/chefs/{id}/own-clients/{clientId}": {
                reponse: {
                    clientId: string;
                    email: string;
                    fullName: string;
                    ownClient: boolean;
                    since: string;
                }[];
            };
            "DELETE /admin/meals/{id}/photo": {
                reponse: components["schemas"]["MealResponseDto"];
            };
            "DELETE /admin/menus/{id}/photo": {
                reponse: {
                    createdAt: string;
                    createdByUserId: string;
                    dishes: {
                        addedAllergens: unknown[];
                        allergens: string[];
                        allergensNone: boolean;
                        allergenSources: {
                            celery: string[];
                        };
                        calories: number;
                        category: string;
                        conditionalAllergens: unknown[];
                        continent: string;
                        cookMinutes: number;
                        country: string;
                        createdAt: string;
                        customAllergens: string[];
                        customDiets: unknown[];
                        description: string;
                        diets: string[];
                        difficulty: string;
                        id: string;
                        imageUrl: unknown;
                        isFeatured: boolean;
                        lockVersion: number;
                        moderation: unknown;
                        name: string;
                        origin: string;
                        portions: number;
                        prepMinutes: number;
                        publishedAt: string;
                        recipe: {
                            ingredients: {
                                aisle: string;
                                allergens: unknown[];
                                catalogIngredientId: string;
                                fixedQuantity: boolean;
                                group: unknown;
                                hiddenFromClient: boolean;
                                incomplete: boolean;
                                link: unknown;
                                name: string;
                                optional: boolean;
                                precision: string;
                                preparation: unknown;
                                qty: number;
                                rawText: unknown;
                                toVerify: boolean;
                                unit: string;
                            }[];
                            reheating: {
                                container: unknown;
                                minutes: number;
                                mode: string;
                                modes: string[];
                                note: string;
                                temperature: number;
                            };
                            steps: {
                                durationMinutes: number;
                                order: number;
                                text: string;
                                type: string;
                            }[];
                            storage: {
                                container: string;
                                days: number;
                                freezable: boolean;
                                freezerMonths: number;
                                method: string;
                                thawing: string;
                            };
                        };
                        recipeComplete: boolean;
                        recipeVersion: number;
                        sourceChangedAt: unknown;
                        status: string;
                        updatedAt: string;
                    }[];
                    id: string;
                    imageUrl: unknown;
                    moderation: unknown;
                    offeredToChefProfileId: unknown;
                    period: string;
                    pitch: string;
                    publishedAt: string;
                    shoppingIncluded: boolean;
                    status: string;
                    title: string;
                    updatedAt: string;
                };
            };
            "DELETE /admin/users/{id}": {
                reponse: components["schemas"]["DeletedUserDto"];
            };
            "DELETE /admin/users/{id}/avatar": {
                reponse: {
                    avatarUrl: unknown;
                };
            };
            "DELETE /me": {
                reponse: components["schemas"]["DeletedUserDto"];
            };
            "GET /admin/ai-settings/recipe-import": {
                reponse: {
                    allowNonEuFallback: boolean;
                    betaChefProfileIds: unknown[];
                    mode: string;
                };
            };
            "GET /admin/attention": {
                reponse: {
                    cesuToConfirm: number;
                    contestedGroceryLines: number;
                    groceryDisputes: number;
                    openIssues: number;
                    quotesNeedingChef: number;
                    urssafRefused: number;
                    urssafRegistrationsFailed: number;
                };
            };
            "GET /admin/blocked-accounts": {
                reponse: {
                    data: {
                        blockedAt: string;
                        blockedReason: string;
                        chefProfileId: unknown;
                        email: string;
                        fullName: string;
                        id: string;
                        role: string;
                    }[];
                    meta: {
                        hasNextPage: boolean;
                        hasPreviousPage: boolean;
                        limit: number;
                        page: number;
                        total: number;
                        totalPages: number;
                    };
                };
            };
            "GET /admin/bookings": {
                reponse: {
                    data: {
                        addressLine: string;
                        amountAfterTax: number;
                        amountTtc: number;
                        arrivedAt: unknown;
                        bookingDate: string;
                        chef: {
                            displayName: string;
                            id: string;
                        };
                        city: string;
                        client: {
                            avatarUrl: unknown;
                            email: string;
                            id: string;
                            name: string;
                        };
                        collectedNetCents: number;
                        commissionCents: number;
                        commissionEstimated: boolean;
                        createdAt: string;
                        currency: string;
                        endsAt: string;
                        extraMeals: number;
                        extraMealsCents: number;
                        extraPersonsCents: number;
                        extraPortionsCents: number;
                        id: string;
                        meals: {
                            mealId: string;
                            name: string;
                            portions: number;
                            recipeVersion: number;
                        }[];
                        mealsCount: number;
                        netCents: number;
                        notes: string;
                        paidCents: number;
                        paymentMethods: string[];
                        persons: number;
                        priceCents: number;
                        reference: string;
                        serviceOffer: {
                            id: string;
                            name: string;
                        };
                        shoppingByClient: boolean;
                        shoppingFeeCents: number;
                        startsAt: string;
                        status: string;
                        timeSlot: string;
                        vatCents: number;
                    }[];
                    meta: {
                        limit: number;
                        page: number;
                        total: number;
                    };
                };
            };
            "GET /admin/bookings/{id}": {
                reponse: {
                    addressLine: string;
                    allergies: string[];
                    amountAfterTax: number;
                    amountTtc: number;
                    arrivedAt: unknown;
                    bookingDate: string;
                    chef: {
                        displayName: string;
                        id: string;
                    };
                    city: string;
                    client: {
                        avatarUrl: unknown;
                        email: string;
                        id: string;
                        name: string;
                    };
                    collectedNetCents: number;
                    commissionCents: number;
                    commissionEstimated: boolean;
                    createdAt: string;
                    currency: string;
                    diets: string[];
                    endsAt: string;
                    extraMeals: number;
                    extraMealsCents: number;
                    extraPersonsCents: number;
                    extraPortionsCents: number;
                    id: string;
                    meals: {
                        mealId: string;
                        name: string;
                        portions: number;
                        recipeVersion: number;
                    }[];
                    mealsCount: number;
                    netCents: number;
                    notes: string;
                    paidCents: number;
                    paymentMethods: string[];
                    persons: number;
                    photos: unknown[];
                    priceCents: number;
                    reference: string;
                    reschedule: unknown;
                    serviceOffer: {
                        id: string;
                        name: string;
                    };
                    shoppingByClient: boolean;
                    shoppingFeeCents: number;
                    startsAt: string;
                    status: string;
                    timeSlot: string;
                    vatCents: number;
                };
            };
            "GET /admin/bookings/{id}/cancellation-terms": {
                reponse: {
                    amountHtCents: number;
                    amountTtcCents: number;
                    amountVatCents: number;
                    card: {
                        brand: string;
                        last4: string;
                    };
                    charge: boolean;
                    fullFrom: string;
                    halfFrom: string;
                    reason: unknown;
                    shareBps: number;
                    vatRateBps: number;
                };
            };
            "GET /admin/bookings/{id}/session-invoice": {
                reponse: {
                    invoice: {
                        amountTtcCents: number;
                        invoiceDate: string;
                        invoiceNumber: string;
                        locked: boolean;
                        uploadedAt: string;
                    };
                    invoicingMode: string;
                };
            };
            "GET /admin/bookings/{id}/session-invoice/download-url": {
                reponse: {
                    expiresAt: string;
                    url: string;
                };
            };
            "GET /admin/bookings/counts": {
                reponse: {
                    request: {
                        accepted: number;
                        awaiting_card: number;
                        awaiting_chef: number;
                        expired: number;
                        refused: number;
                    };
                    status: {
                        cancelled: number;
                        completed: number;
                        confirmed: number;
                        cooking: number;
                        delivered: number;
                        disputed: number;
                        pending: number;
                        shopping: number;
                    };
                    total: number;
                };
            };
            "GET /admin/bookings/issues": {
                reponse: {
                    counts: {
                        open: number;
                    };
                    data: {
                        booking: {
                            chef: {
                                displayName: string;
                                id: string;
                                userId: string;
                            };
                            client: {
                                fullName: string;
                                id: string;
                            };
                            endsAt: string;
                            id: string;
                            reference: string;
                            startsAt: string;
                            status: string;
                        };
                        createdAt: string;
                        details: string;
                        id: string;
                        reason: string;
                        reasonLabel: string;
                        resolution: unknown;
                        resolvedAt: unknown;
                    }[];
                };
            };
            "GET /admin/cesu-payments": {
                reponse: components["schemas"]["CesuPaymentDto"][];
            };
            "GET /admin/cesu-payments/{id}/proof-url": {
                reponse: {
                    expiresAt: string;
                    url: string;
                };
            };
            "GET /admin/chef-applications": {
                reponse: {
                    data: {
                        city: string;
                        id: string;
                        isActive: boolean;
                        lastSeenAt: string;
                        missingDocuments: number;
                        name: string;
                        pendingDocuments: number;
                        reactivatedPendingReview: boolean;
                        reference: string;
                        status: string;
                        submittedAt: string;
                        userId: string;
                        waitingSinceHours: number;
                    }[];
                    meta: {
                        hasNextPage: boolean;
                        hasPreviousPage: boolean;
                        limit: number;
                        page: number;
                        total: number;
                        totalPages: number;
                    };
                };
            };
            "GET /admin/chef-applications/{id}": {
                reponse: {
                    address: {
                        city: string;
                        country: string;
                        line2: unknown;
                        postcode: string;
                        street: string;
                    };
                    canApprove: boolean;
                    chefProfileId: string;
                    company: {
                        legalForm: string;
                        sap: {
                            declarationNumber: string;
                            path: string;
                        };
                        siret: string;
                    };
                    consent: {
                        acceptedAt: string;
                        privacyPolicy: boolean;
                        terms: boolean;
                    };
                    decidedAt: unknown;
                    documents: {
                        expiresOn: string;
                        family: string;
                        fileName: string;
                        label: string;
                        reason: unknown;
                        reasonCode: unknown;
                        required: boolean;
                        sizeBytes: number;
                        status: string;
                        submittedAt: string;
                        type: string;
                        version: number;
                    }[];
                    dossierStatus: string;
                    id: string;
                    identity: {
                        email: string;
                        firstName: string;
                        lastName: string;
                        phone: string;
                    };
                    interventionZones: {
                        cities: {
                            dept: string;
                            insee: string;
                            name: string;
                        }[];
                        regionCode: string;
                        regionLabel: string;
                        scope: string;
                    }[];
                    isActive: boolean;
                    reference: string;
                    status: string;
                    submittedAt: string;
                    userId: string;
                    workAuthorization: {
                        details: unknown;
                        status: string;
                    };
                };
            };
            "GET /admin/chef-applications/{id}/documents/{type}/download-url": {
                reponse: {
                    expiresAt: string;
                    type: string;
                    url: string;
                    version: number;
                };
            };
            "GET /admin/chef-applications/counts": {
                reponse: {
                    all: number;
                    approvedWithPendingDocuments: number;
                    changesRequested: number;
                    pendingDocuments: number;
                    rejected: number;
                    submitted: number;
                };
            };
            "GET /admin/chefs": {
                reponse: {
                    data: {
                        application: {
                            id: string;
                            reference: string;
                            status: string;
                        };
                        autoSuspendedAt: unknown;
                        avatarUrl: unknown;
                        city: string;
                        counts: {
                            completedBookings: number;
                            publishedDishes: number;
                            publishedMenus: number;
                            upcomingBookings: number;
                        };
                        createdAt: string;
                        displayName: string;
                        email: string;
                        fullName: string;
                        id: string;
                        isActive: boolean;
                        isVerified: boolean;
                        pausedAt: unknown;
                        phone: string;
                        reactivatedPendingReview: boolean;
                        regions: {
                            code: string;
                            label: string;
                        }[];
                        state: string;
                        subscription: {
                            billed: boolean;
                            plan: string;
                        };
                        tier: string;
                        tierLabel: string;
                        userId: string;
                    }[];
                    meta: {
                        hasNextPage: boolean;
                        hasPreviousPage: boolean;
                        limit: number;
                        page: number;
                        total: number;
                        totalPages: number;
                    };
                };
            };
            "GET /admin/chefs/{id}": {
                reponse: {
                    application: {
                        decidedAt: string;
                        id: string;
                        reference: string;
                        status: string;
                        submittedAt: string;
                    };
                    autoSuspendedAt: unknown;
                    avatarUrl: unknown;
                    bio: string;
                    calendarConnected: boolean;
                    city: string;
                    counts: {
                        completedBookings: number;
                        publishedDishes: number;
                        publishedMenus: number;
                        upcomingBookings: number;
                    };
                    createdAt: string;
                    displayName: string;
                    email: string;
                    fullName: string;
                    id: string;
                    isActive: boolean;
                    isVerified: boolean;
                    pausedAt: unknown;
                    payoutsConnected: boolean;
                    phone: string;
                    reactivatedPendingReview: boolean;
                    regions: {
                        code: string;
                        label: string;
                    }[];
                    sapDeclarationNumber: unknown;
                    sapPath: string;
                    serviceRadiusKm: number;
                    state: string;
                    subscription: {
                        billed: boolean;
                        plan: string;
                    };
                    tier: string;
                    tierLabel: string;
                    urssafTiersPrestationStatus: string;
                    userId: string;
                    zones: {
                        cities: {
                            dept: string;
                            insee: string;
                            name: string;
                        }[];
                        regionCode: string;
                        regionLabel: string;
                        scope: string;
                    }[];
                };
            };
            "GET /admin/chefs/{id}/bank-account": {
                reponse: {
                    bic: string;
                    checks: {
                        bicMatchesCountry: boolean;
                        holder: string;
                        ibanChecksum: boolean;
                        legalName: string;
                        mandateIbanLast4: string;
                        sameAsMandate: boolean;
                    };
                    decidedAt: unknown;
                    document: {
                        fileName: string;
                        mimeType: string;
                        sizeBytes: number;
                    };
                    holderName: string;
                    ibanCountry: string;
                    ibanLast4: string;
                    rejectionReason: unknown;
                    status: string;
                    submittedAt: string;
                };
            };
            "GET /admin/chefs/{id}/bank-account/reveal": {
                reponse: {
                    bic: string;
                    holderName: string;
                    iban: string;
                    status: string;
                };
            };
            "GET /admin/chefs/{id}/dishes": {
                reponse: {
                    addedAllergens: unknown[];
                    allergens: string[];
                    allergensNone: boolean;
                    allergenSources: {
                        celery: string[];
                    };
                    calories: number;
                    category: string;
                    chef: {
                        displayName: string;
                        id: string;
                    };
                    chefProfileId: string;
                    conditionalAllergens: unknown[];
                    continent: string;
                    cookMinutes: number;
                    country: string;
                    createdAt: string;
                    customAllergens: string[];
                    customDiets: unknown[];
                    description: string;
                    diets: string[];
                    difficulty: string;
                    id: string;
                    imageUrl: unknown;
                    isFeatured: boolean;
                    lockVersion: number;
                    moderation: unknown;
                    name: string;
                    origin: string;
                    portions: number;
                    prepMinutes: number;
                    publishedAt: string;
                    recipe: {
                        ingredients: {
                            aisle: string;
                            allergens: unknown[];
                            catalogIngredientId: string;
                            fixedQuantity: boolean;
                            group: unknown;
                            hiddenFromClient: boolean;
                            incomplete: boolean;
                            link: unknown;
                            name: string;
                            optional: boolean;
                            precision: string;
                            preparation: unknown;
                            qty: number;
                            rawText: unknown;
                            toVerify: boolean;
                            unit: string;
                        }[];
                        reheating: {
                            container: unknown;
                            minutes: number;
                            mode: string;
                            modes: string[];
                            note: string;
                            temperature: number;
                        };
                        steps: {
                            durationMinutes: number;
                            order: number;
                            text: string;
                            type: string;
                        }[];
                        storage: {
                            container: string;
                            days: number;
                            freezable: boolean;
                            freezerMonths: number;
                            method: string;
                            thawing: string;
                        };
                    };
                    recipeComplete: boolean;
                    recipeVersion: number;
                    review: {
                        pendingSince: string;
                        reason: string;
                        reviewedAt: unknown;
                    };
                    sourceChangedAt: unknown;
                    status: string;
                    updatedAt: string;
                    usage: {
                        bookings: number;
                        menus: number;
                    };
                }[];
            };
            "GET /admin/chefs/{id}/menus": {
                reponse: {
                    chef: {
                        displayName: string;
                        id: string;
                    };
                    chefProfileId: string;
                    createdAt: string;
                    dishCount: number;
                    dishes: {
                        addedAllergens: unknown[];
                        allergens: string[];
                        allergensNone: boolean;
                        allergenSources: {
                            celery: string[];
                        };
                        calories: number;
                        category: string;
                        chef: {
                            displayName: string;
                            id: string;
                        };
                        chefProfileId: string;
                        conditionalAllergens: unknown[];
                        continent: string;
                        cookMinutes: number;
                        country: string;
                        createdAt: string;
                        customAllergens: string[];
                        customDiets: unknown[];
                        description: string;
                        diets: string[];
                        difficulty: string;
                        id: string;
                        imageUrl: unknown;
                        isFeatured: boolean;
                        lockVersion: number;
                        moderation: unknown;
                        name: string;
                        origin: string;
                        portions: number;
                        prepMinutes: number;
                        publishedAt: string;
                        recipe: {
                            ingredients: {
                                aisle: string;
                                allergens: unknown[];
                                catalogIngredientId: string;
                                fixedQuantity: boolean;
                                group: unknown;
                                hiddenFromClient: boolean;
                                incomplete: boolean;
                                link: unknown;
                                name: string;
                                optional: boolean;
                                precision: string;
                                preparation: unknown;
                                qty: number;
                                rawText: unknown;
                                toVerify: boolean;
                                unit: string;
                            }[];
                            reheating: {
                                container: unknown;
                                minutes: number;
                                mode: string;
                                modes: string[];
                                note: string;
                                temperature: number;
                            };
                            steps: {
                                durationMinutes: number;
                                order: number;
                                text: string;
                                type: string;
                            }[];
                            storage: {
                                container: string;
                                days: number;
                                freezable: boolean;
                                freezerMonths: number;
                                method: string;
                                thawing: string;
                            };
                        };
                        recipeComplete: boolean;
                        recipeVersion: number;
                        review: {
                            pendingSince: string;
                            reason: string;
                            reviewedAt: unknown;
                        };
                        sourceChangedAt: unknown;
                        status: string;
                        updatedAt: string;
                        usage: {
                            bookings: number;
                            menus: number;
                        };
                    }[];
                    id: string;
                    imageUrl: unknown;
                    moderation: unknown;
                    period: string;
                    pitch: string;
                    publishedAt: string;
                    review: {
                        pendingSince: string;
                        reason: string;
                        reviewedAt: unknown;
                    };
                    shoppingIncluded: boolean;
                    status: string;
                    title: string;
                    updatedAt: string;
                }[];
            };
            "GET /admin/chefs/{id}/own-clients": {
                reponse: {
                    clientId: string;
                    email: string;
                    fullName: string;
                    ownClient: boolean;
                    since: string;
                }[];
            };
            "GET /admin/chefs/{id}/transactions": {
                reponse: {
                    chefProfileId: string;
                    totals: {
                        byStatus: {
                            pending: {
                                amountTtcCents: number;
                                count: number;
                            };
                        };
                        collectable: {
                            amountTtcCents: number;
                            count: number;
                        };
                    };
                    transactions: {
                        amountCents: number;
                        booking: {
                            clientName: string;
                            id: string;
                            reference: string;
                            startsAt: string;
                        };
                        commission: {
                            amountTtcCents: number;
                            collectable: boolean;
                            collectionMethod: string;
                            id: string;
                            invoice: unknown;
                            lastDebit: unknown;
                            status: string;
                        };
                        createdAt: string;
                        externalReference: string;
                        method: string;
                        paidAt: string;
                        paymentId: string;
                        purpose: string;
                        status: string;
                        urssafReference: unknown;
                    }[];
                };
            };
            "GET /admin/chefs/counts": {
                reponse: {
                    all: number;
                    offline: number;
                    online: number;
                    pending: number;
                    suspended: number;
                };
            };
            "GET /admin/clients": {
                reponse: components["schemas"]["PaginatedAdminClientsDto"];
            };
            "GET /admin/clients/{id}": {
                reponse: components["schemas"]["AdminClientDto"];
            };
            "GET /admin/clients/{id}/booking-series": {
                reponse: {
                    data: {
                        chef: {
                            displayName: string;
                            id: string;
                        };
                        client: {
                            id: string;
                            name: string;
                        };
                        createdAt: string;
                        dates: {
                            booking: {
                                id: string;
                                reference: string;
                            };
                            confirmBy: unknown;
                            confirmFrom: unknown;
                            endsAt: string;
                            id: string;
                            plannedOn: string;
                            proposedByChef: boolean;
                            startsAt: string;
                            state: string;
                        }[];
                        durationMinutes: number;
                        endedAt: unknown;
                        endedBy: unknown;
                        everyWeeks: number;
                        id: string;
                        mealsCount: number;
                        pausedUntil: unknown;
                        persons: number;
                        serviceOffer: {
                            id: string;
                            mealsIncluded: number;
                            name: string;
                        };
                        startMinute: number;
                        startsOn: string;
                        weekday: number;
                    }[];
                };
            };
            "GET /admin/clients/{id}/overview": {
                reponse: {
                    contactMessages: {
                        createdAt: string;
                        id: string;
                        status: string;
                        subject: string;
                    }[];
                    conversations: {
                        chefName: unknown;
                        flagged: boolean;
                        id: string;
                        lastMessageAt: string;
                        type: string;
                        unread: boolean;
                    }[];
                    issues: {
                        bookingId: string;
                        chefName: string;
                        createdAt: string;
                        id: string;
                        reasonLabel: string;
                        resolution: string;
                        resolvedAt: string;
                        sessionAt: string;
                    }[];
                    payments: {
                        amountHtCents: number;
                        amountTtcCents: number;
                        amountVatCents: number;
                        at: string;
                        bookingId: string;
                        cesuStatus: unknown;
                        custom: boolean;
                        id: string;
                        invoice: unknown;
                        method: string;
                        purpose: string;
                        refundedCents: number;
                        status: string;
                        vatRateBps: number;
                    }[];
                    quotes: {
                        chefName: string;
                        createdAt: string;
                        id: string;
                        persons: number;
                        status: string;
                        title: string;
                    }[];
                    reviews: {
                        chefName: string;
                        createdAt: string;
                        id: string;
                        rating: number;
                        reportPending: boolean;
                        sessionAt: string;
                        status: string;
                    }[];
                    todo: {
                        at: string;
                        kind: string;
                        targetId: string;
                        urssafWaiting: boolean;
                    }[];
                    urssaf: {
                        registeredAt: string;
                        state: string;
                    };
                    userId: string;
                };
            };
            "GET /admin/commission-invoices": {
                reponse: components["schemas"]["CommissionInvoiceDto"][];
            };
            "GET /admin/contact-messages": {
                reponse: {
                    data: {
                        createdAt: string;
                        email: string;
                        id: string;
                        message: string;
                        name: string;
                        phone: string;
                        replies: unknown[];
                        source: string;
                        status: string;
                        subject: string;
                    }[];
                    meta: {
                        hasNextPage: boolean;
                        hasPreviousPage: boolean;
                        limit: number;
                        page: number;
                        total: number;
                        totalPages: number;
                    };
                };
            };
            "GET /admin/contact-messages/{id}": {
                reponse: {
                    createdAt: string;
                    email: string;
                    id: string;
                    message: string;
                    name: string;
                    phone: string;
                    replies: unknown[];
                    source: string;
                    status: string;
                    subject: string;
                };
            };
            "GET /admin/contact-messages/counts": {
                reponse: {
                    archived: number;
                    new: number;
                    read: number;
                    replied: number;
                };
            };
            "GET /admin/conversations": {
                reponse: {
                    data: {
                        booking: {
                            endsAt: string;
                            id: string;
                            reference: string;
                            startsAt: string;
                            status: string;
                        };
                        chef: {
                            avatarUrl: unknown;
                            chefProfileId: string;
                            email: string;
                            name: string;
                            userId: string;
                        };
                        client: {
                            avatarUrl: unknown;
                            email: string;
                            name: string;
                            userId: string;
                        };
                        contactFlaggedAt: string;
                        contactReleased: boolean;
                        createdAt: string;
                        id: string;
                        lastMessage: {
                            attachments: {
                                fileName: string;
                                id: string;
                                mimeType: string;
                                sizeBytes: number;
                            }[];
                            body: string;
                            clientMessageId: string;
                            contactDetected: boolean;
                            conversationId: string;
                            createdAt: string;
                            id: string;
                            senderName: string;
                            senderRole: string;
                        };
                        lastMessageAt: string;
                        supportUser: unknown;
                        type: string;
                        unreadCount: number;
                    }[];
                    meta: {
                        hasNextPage: boolean;
                        hasPreviousPage: boolean;
                        limit: number;
                        page: number;
                        total: number;
                        totalPages: number;
                    };
                };
            };
            "GET /admin/conversations/{id}": {
                reponse: {
                    booking: {
                        endsAt: string;
                        id: string;
                        reference: string;
                        startsAt: string;
                        status: string;
                    };
                    chef: {
                        avatarUrl: unknown;
                        chefProfileId: string;
                        email: string;
                        name: string;
                        userId: string;
                    };
                    client: {
                        avatarUrl: unknown;
                        email: string;
                        name: string;
                        userId: string;
                    };
                    contactFlaggedAt: string;
                    contactReleased: boolean;
                    createdAt: string;
                    id: string;
                    lastMessage: {
                        attachments: {
                            fileName: string;
                            id: string;
                            mimeType: string;
                            sizeBytes: number;
                        }[];
                        body: string;
                        clientMessageId: string;
                        contactDetected: boolean;
                        conversationId: string;
                        createdAt: string;
                        id: string;
                        senderName: string;
                        senderRole: string;
                    };
                    lastMessageAt: string;
                    supportUser: unknown;
                    type: string;
                    unreadCount: number;
                };
            };
            "GET /admin/conversations/{id}/attachments/{attachmentId}/download-url": {
                reponse: {
                    expiresAt: string;
                    url: string;
                };
            };
            "GET /admin/conversations/{id}/messages": {
                reponse: {
                    data: {
                        attachments: {
                            fileName: string;
                            id: string;
                            mimeType: string;
                            sizeBytes: number;
                        }[];
                        body: string;
                        clientMessageId: string;
                        contactDetected: boolean;
                        conversationId: string;
                        createdAt: string;
                        id: string;
                        senderName: string;
                        senderRole: string;
                    }[];
                    nextCursor: unknown;
                };
            };
            "GET /admin/conversations/counts": {
                reponse: {
                    flagged: number;
                    unread: number;
                };
            };
            "GET /admin/dashboard": {
                reponse: {
                    revenue: {
                        amountAfterTax: number;
                        amountHt: number;
                        amountTtc: number;
                        amountVat: number;
                        priceCents: number;
                        vat: {
                            amountHt: number;
                            amountTtc: number;
                            amountVat: number;
                            rateBps: number;
                        }[];
                    };
                    serviceOfferSplit: {
                        chef: {
                            displayName: string;
                            id: string;
                        };
                        count: number;
                        custom: boolean;
                        name: string;
                        serviceOfferId: string;
                    }[];
                    sessionsByStatus: {
                        _count: {
                            _all: number;
                        };
                        status: string;
                    }[];
                    topMeals: {
                        _sum: {
                            portions: number;
                        };
                        mealId: string;
                    }[];
                };
            };
            "GET /admin/dishes": {
                reponse: {
                    data: {
                        allergens: string[];
                        allergensNone: boolean;
                        chef: {
                            displayName: string;
                            id: string;
                        };
                        customAllergens: string[];
                        customDiets: unknown[];
                        flags: string[];
                        id: string;
                        imageUrl: string;
                        name: string;
                        pendingSince: string;
                        prepTime: number;
                        publishedAt: string;
                        reviewedAt: unknown;
                        reviewState: string;
                        status: string;
                        type: string;
                    }[];
                    meta: {
                        hasNextPage: boolean;
                        hasPreviousPage: boolean;
                        limit: number;
                        page: number;
                        total: number;
                        totalPages: number;
                    };
                };
            };
            "GET /admin/dishes/custom-values": {
                reponse: {
                    allergens: {
                        count: number;
                        value: string;
                    }[];
                    diets: {
                        count: number;
                        value: string;
                    }[];
                };
            };
            "GET /admin/fiscal-attestations": {
                reponse: components["schemas"]["FiscalAttestationDto"][];
            };
            "GET /admin/fiscal-attestations/{clientId}": {
                reponse: components["schemas"]["FiscalAttestationDto"];
            };
            "GET /admin/gift-cards/stats": {
                reponse: {
                    expiring: {
                        balanceCents: number;
                        count: number;
                    };
                    sold: {
                        amountTtcCents: number;
                        count: number;
                    };
                    toServe: {
                        balanceCents: number;
                        count: number;
                    };
                };
            };
            "GET /admin/held-applications": {
                reponse: {
                    data: {
                        city: string;
                        email: string;
                        firstName: string;
                        id: string;
                        lastName: string;
                        phone: string;
                        receivedAt: string;
                    }[];
                    meta: {
                        limit: number;
                        page: number;
                        total: number;
                        totalPages: number;
                    };
                };
            };
            "GET /admin/ingredients": {
                reponse: {
                    data: {
                        aisle: string;
                        aliases: string[];
                        allergens: unknown[];
                        allergensNone: boolean;
                        carryPending: boolean;
                        chef: unknown;
                        createdAt: string;
                        diets: string[];
                        id: string;
                        isBasic: boolean;
                        name: string;
                        private: boolean;
                        reviewedAt: unknown;
                        seasonMonths: number[];
                        status: string;
                        updatedAt: string;
                    }[];
                    meta: {
                        limit: number;
                        page: number;
                        total: number;
                    };
                    seasonReview: {
                        due: boolean;
                        reason: string;
                        reviewedAt: unknown;
                        season: string;
                        seasonStartsAt: string;
                    };
                };
            };
            "GET /admin/ingredients/{id}/dishes": {
                reponse: {
                    data: {
                        allergensVerifiedAt: string;
                        chef: {
                            displayName: string;
                            id: string;
                        };
                        id: string;
                        name: string;
                        status: string;
                    }[];
                    total: number;
                };
            };
            "GET /admin/ingredients/{id}/impact": {
                reponse: {
                    chefs: number;
                    dishes: number;
                    verifiedDishes: number;
                };
            };
            "GET /admin/meals": {
                reponse: components["schemas"]["MealResponseDto"][];
            };
            "GET /admin/meals/{id}": {
                reponse: components["schemas"]["MealResponseDto"];
            };
            "GET /admin/menu-weeks": {
                reponse: {
                    createdAt: string;
                    id: string;
                    meals: {
                        meal: {
                            addedAllergens: string[];
                            allergens: string[];
                            allergensNone: boolean;
                            calories: number;
                            category: string;
                            chefProfileId: unknown;
                            conditionalAllergens: unknown[];
                            continent: string;
                            cookTime: number;
                            country: string;
                            createdAt: string;
                            createdByUserId: string;
                            customAllergens: unknown[];
                            customDiets: unknown[];
                            description: string;
                            dietaryTags: string[];
                            difficulty: string;
                            id: string;
                            imageUrl: unknown;
                            ingredients: {
                                aisle: string;
                                allergens: unknown[];
                                catalogIngredientId: string;
                                incomplete: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            }[];
                            isFeatured: boolean;
                            name: string;
                            offeredToChefProfileId: unknown;
                            portions: number;
                            prepTime: number;
                            publishedAt: string;
                            reheating: {
                                container: unknown;
                                minutes: number;
                                mode: string;
                                modes: string[];
                                note: unknown;
                                temperature: number;
                            };
                            status: string;
                            steps: {
                                durationMinutes: number;
                                order: number;
                                text: string;
                                type: string;
                            }[];
                            storage: {
                                container: unknown;
                                days: number;
                                freezable: boolean;
                                freezerMonths: unknown;
                                method: string;
                                thawing: unknown;
                            };
                            updatedAt: string;
                        };
                        mealId: string;
                        menuWeekId: string;
                    }[];
                    publishedAt: string;
                    updatedAt: string;
                    weekNumber: number;
                    year: number;
                }[];
            };
            "GET /admin/menus": {
                reponse: {
                    createdAt: string;
                    createdByUserId: string;
                    dishes: {
                        addedAllergens: unknown[];
                        allergens: string[];
                        allergensNone: boolean;
                        allergenSources: {
                            celery: string[];
                        };
                        calories: number;
                        category: string;
                        conditionalAllergens: unknown[];
                        continent: string;
                        cookMinutes: number;
                        country: string;
                        createdAt: string;
                        customAllergens: string[];
                        customDiets: unknown[];
                        description: string;
                        diets: string[];
                        difficulty: string;
                        id: string;
                        imageUrl: unknown;
                        isFeatured: boolean;
                        lockVersion: number;
                        moderation: unknown;
                        name: string;
                        origin: string;
                        portions: number;
                        prepMinutes: number;
                        publishedAt: string;
                        recipe: {
                            ingredients: {
                                aisle: string;
                                allergens: unknown[];
                                catalogIngredientId: string;
                                fixedQuantity: boolean;
                                group: unknown;
                                hiddenFromClient: boolean;
                                incomplete: boolean;
                                link: unknown;
                                name: string;
                                optional: boolean;
                                precision: string;
                                preparation: unknown;
                                qty: number;
                                rawText: unknown;
                                toVerify: boolean;
                                unit: string;
                            }[];
                            reheating: {
                                container: unknown;
                                minutes: number;
                                mode: string;
                                modes: string[];
                                note: string;
                                temperature: number;
                            };
                            steps: {
                                durationMinutes: number;
                                order: number;
                                text: string;
                                type: string;
                            }[];
                            storage: {
                                container: string;
                                days: number;
                                freezable: boolean;
                                freezerMonths: number;
                                method: string;
                                thawing: string;
                            };
                        };
                        recipeComplete: boolean;
                        recipeVersion: number;
                        sourceChangedAt: unknown;
                        status: string;
                        updatedAt: string;
                    }[];
                    id: string;
                    imageUrl: unknown;
                    moderation: unknown;
                    offeredToChefProfileId: unknown;
                    period: string;
                    pitch: string;
                    publishedAt: string;
                    shoppingIncluded: boolean;
                    status: string;
                    title: string;
                    updatedAt: string;
                }[];
            };
            "GET /admin/payment-incidents": {
                reponse: {
                    items: {
                        amountCents: number;
                        amountHtCents: number;
                        amountVatCents: number;
                        booking: {
                            clientName: string;
                            id: string;
                            reference: string;
                        };
                        chef: {
                            id: string;
                            name: string;
                        };
                        chefShareCents: number;
                        createdAt: string;
                        creditNoteDue: boolean;
                        creditNoteNumber: unknown;
                        fault: unknown;
                        faultDue: boolean;
                        id: string;
                        invoiceNumber: string;
                        kind: string;
                        paymentMethod: string;
                        reason: unknown;
                        recoveryReference: unknown;
                        recoveryStatus: string;
                        status: string;
                        subject: string;
                        vatRateBps: number;
                    }[];
                    openCount: number;
                };
            };
            "GET /admin/payment-invoices/{id}/download-url": {
                reponse: components["schemas"]["DocumentLinkDto"];
            };
            "GET /admin/payouts/summary": {
                reponse: {
                    awaitingCents: number;
                    bankFeedConfigured: boolean;
                    lastReconciliation: {
                        at: string;
                        matched: number;
                        received: number;
                    };
                    lateCents: number;
                    lateChefs: number;
                    marginCents: number;
                    payableCents: number;
                    payableChefs: number;
                    vatCents: number;
                };
            };
            "GET /admin/promo-codes/stats": {
                reponse: {
                    codesUsed: number;
                    costHtCents: number;
                    newChefs: number;
                    newClients: number;
                    since: string;
                };
            };
            "GET /admin/protection": {
                reponse: {
                    attackMode: {
                        active: boolean;
                        by: string;
                        since: string;
                        until: string;
                    };
                    blockedAccounts: number;
                    heldApplications: number;
                    lastHour: {
                        counts: {
                            applications: number;
                            contacts: number;
                            refused: number;
                            signUps: number;
                        };
                        thresholds: {
                            applications: number;
                            contacts: number;
                            refused: number;
                            signUps: number;
                        };
                    };
                };
            };
            "GET /admin/quotes": {
                reponse: {
                    activeOffer: unknown;
                    address: {
                        city: string;
                        line: string;
                        postalCode: string;
                    };
                    allergies: string[];
                    assignedChef: {
                        chefProfileId: string;
                        displayName: string;
                        userId: string;
                    };
                    assignedChefUserId: string;
                    booking: unknown;
                    brief: string;
                    budgetCents: number;
                    chef: {
                        avatarUrl: unknown;
                        chefProfileId: string;
                        city: string;
                        displayName: string;
                        userId: string;
                    };
                    chefDeclinedAt: unknown;
                    chefDeclineReason: unknown;
                    client: {
                        email: string;
                        id: string;
                        name: string;
                        phone: string;
                    };
                    clientId: string;
                    createdAt: string;
                    cuisine: string;
                    desiredDate: string;
                    diet: string[];
                    endTime: string;
                    id: string;
                    mealsCount: number;
                    occasion: string;
                    offers: unknown[];
                    persons: number;
                    reference: string;
                    startTime: string;
                    status: string;
                    timeSlot: string;
                    title: string;
                    updatedAt: string;
                }[];
            };
            "GET /admin/quotes/{id}": {
                reponse: {
                    activeOffer: {
                        afterTaxCreditCents: number;
                        clientPriceCents: number;
                        commissionBps: number;
                        conditions: string;
                        createdAt: string;
                        decidedAt: unknown;
                        declineReason: unknown;
                        id: string;
                        netCents: number;
                        proposedDate: unknown;
                        proposedEndTime: unknown;
                        proposedStartTime: unknown;
                        proposedTimeSlot: unknown;
                        status: string;
                        validUntil: string;
                        viewedAt: unknown;
                    };
                    address: {
                        city: string;
                        line: string;
                        postalCode: string;
                    };
                    allergies: string[];
                    assignedChef: {
                        chefProfileId: string;
                        displayName: string;
                        userId: string;
                    };
                    assignedChefUserId: string;
                    booking: unknown;
                    brief: string;
                    budgetCents: number;
                    chef: {
                        avatarUrl: unknown;
                        chefProfileId: string;
                        city: string;
                        displayName: string;
                        userId: string;
                    };
                    chefDeclinedAt: unknown;
                    clientId: string;
                    createdAt: string;
                    cuisine: string;
                    desiredDate: string;
                    diet: string[];
                    endTime: string;
                    id: string;
                    mealsCount: number;
                    occasion: string;
                    offers: {
                        afterTaxCreditCents: number;
                        clientPriceCents: number;
                        commissionBps: number;
                        conditions: string;
                        createdAt: string;
                        decidedAt: unknown;
                        declineReason: unknown;
                        id: string;
                        netCents: number;
                        proposedDate: unknown;
                        proposedEndTime: unknown;
                        proposedStartTime: unknown;
                        proposedTimeSlot: unknown;
                        status: string;
                        validUntil: string;
                        viewedAt: unknown;
                    }[];
                    persons: number;
                    reference: string;
                    startTime: string;
                    status: string;
                    timeSlot: string;
                    title: string;
                    updatedAt: string;
                };
            };
            "GET /admin/recipe-imports/unlinked-names": {
                reponse: {
                    chefs: number;
                    count: number;
                    name: string;
                    suggestion: {
                        aliases: unknown[];
                        id: string;
                        name: string;
                    };
                }[];
            };
            "GET /admin/service-offers": {
                reponse: {
                    active: boolean;
                    bookingsCount: number;
                    chef: {
                        displayName: string;
                        id: string;
                    };
                    currency: string;
                    description: unknown;
                    durationMinutes: number;
                    extraPersonCents: number;
                    extraPortionCents: number;
                    id: string;
                    includedPersons: number;
                    includedPortions: number;
                    mealsIncluded: number;
                    name: string;
                    priceCents: number;
                    priceHtCents: number;
                    revenue: {
                        htCents: number;
                        ttcCents: number;
                        vatCents: number;
                    };
                    shoppingFeeCents: number;
                    shoppingIncluded: boolean;
                    supplements: {
                        extraPersonCents: number;
                        extraPortionCents: number;
                        includedPersons: number;
                        includedPortions: number;
                    };
                    vatRateBps: number;
                }[];
            };
            "GET /admin/service-offers/summary": {
                reponse: {
                    chefsWithoutActiveOffer: {
                        displayName: string;
                        id: string;
                    }[];
                };
            };
            "GET /admin/session-invoices/missing": {
                reponse: {
                    amountTtcCents: number;
                    bookingId: string;
                    chefName: string;
                    clientName: string;
                    methods: string[];
                    reference: string;
                    startsAt: string;
                    urssafWaiting: boolean;
                }[];
            };
            "GET /admin/settings/aisles": {
                reponse: {
                    aisles: {
                        code: string;
                        label: string;
                    }[];
                    updatedAt: string;
                };
            };
            "GET /admin/settings/booking-series": {
                reponse: {
                    confirmDays: number;
                    enabled: boolean;
                    horizonWeeks: number;
                    releaseDays: number;
                    remindDays: number;
                    updatedAt: unknown;
                };
            };
            "GET /admin/settings/booking-supplements": {
                reponse: {
                    extraMealCents: number;
                    extraPersonCents: number;
                    includedPersons: number;
                    updatedAt: string;
                };
            };
            "GET /admin/settings/cesu-fee": {
                reponse: {
                    byTier: {
                        tier_2: number;
                    };
                    defaultBps: number;
                    updatedAt: unknown;
                };
            };
            "GET /admin/settings/chef-tier-grid": {
                reponse: {
                    active: boolean;
                    chefCounts: {
                        tier_1: number;
                        tier_2: number;
                        tier_3: number;
                        tier_4: number;
                    };
                    labels: {
                        tier_1: string;
                        tier_2: string;
                        tier_3: string;
                        tier_4: string;
                    };
                    platformCommissionBps: number;
                    subscriptionVatRateBps: number;
                    tiers: {
                        tier_1: {
                            committedMonthlyTtcCents: number;
                            monthlyTtcCents: number;
                            ownClientCommissionBps: number;
                            showcaseCommissionBps: number;
                        };
                        tier_2: {
                            committedMonthlyTtcCents: number;
                            monthlyTtcCents: number;
                            ownClientCommissionBps: number;
                            showcaseCommissionBps: number;
                        };
                        tier_3: {
                            committedMonthlyTtcCents: number;
                            monthlyTtcCents: number;
                            ownClientCommissionBps: number;
                            showcaseCommissionBps: number;
                        };
                    };
                    updatedAt: unknown;
                    welcome: {
                        commissionBps: number;
                        days: number;
                    };
                };
            };
            "GET /admin/settings/chef-tiers": {
                reponse: {
                    labels: {
                        tier_1: string;
                        tier_2: string;
                        tier_3: string;
                        tier_4: string;
                    };
                    rules: {
                        tier_1: {
                            capabilities: {
                                code: string;
                                label: string;
                            }[];
                            commissionBps: number;
                            decided: boolean;
                            ownClientCommissionBps: number;
                        };
                        tier_2: {
                            capabilities: {
                                code: string;
                                label: string;
                            }[];
                            commissionBps: number;
                            decided: boolean;
                            ownClientCommissionBps: number;
                        };
                    };
                    updatedAt: string;
                };
            };
            "GET /admin/settings/codes-online": {
                reponse: components["schemas"]["CodesOnlineDto"];
            };
            "GET /admin/settings/commission": {
                reponse: {
                    commissionBps: number;
                    updatedAt: string;
                };
            };
            "GET /admin/settings/fridge-alert": {
                reponse: {
                    days: number;
                    updatedAt: unknown;
                };
            };
            "GET /admin/settings/groceries": {
                reponse: {
                    budgetMaxCents: number;
                    recommendedShoppingFeeMinCents: number;
                    updatedAt: unknown;
                };
            };
            "GET /admin/settings/recipe-profiles": {
                reponse: {
                    profiles: {
                        code: string;
                        label: string;
                    }[];
                    updatedAt: string;
                };
            };
            "GET /admin/settings/reheat-modes": {
                reponse: {
                    modes: {
                        code: string;
                        label: string;
                    }[];
                    updatedAt: string;
                };
            };
            "GET /admin/subscription-invoices": {
                reponse: {
                    invoicingMode: string;
                    items: {
                        amountHtCents: number;
                        amountTtcCents: number;
                        amountVatCents: number;
                        chefName: string;
                        chefProfileId: string;
                        id: string;
                        invoice: {
                            invoiceDate: string;
                            invoiceNumber: string;
                            uploaded: boolean;
                        };
                        paidAt: string;
                        periodStart: string;
                        plan: string;
                        tierLabel: string;
                        vatRateBps: number;
                    }[];
                    missing: number;
                    month: string;
                    months: {
                        missing: number;
                        month: string;
                    }[];
                };
            };
            "GET /admin/urssaf-links": {
                reponse: {
                    chefName: string;
                    chefProfileId: string;
                    client: {
                        email: string;
                        id: string;
                        name: string;
                    };
                    decidedAt: unknown;
                    id: string;
                    refusalReason: unknown;
                    requestedAt: string;
                    status: string;
                }[];
            };
            "GET /admin/urssaf-links/{id}/dossier": {
                reponse: {
                    chefNovaCode: string;
                    chefProfileId: string;
                    clientId: string;
                    dossier: {
                        accountHolder: string;
                        address: {
                            city: string;
                            countryCode: string;
                            line1: string;
                            line2: unknown;
                            postalCode: string;
                        };
                        bic: string;
                        birthCommuneCode: string;
                        birthCommuneName: string;
                        birthCountryCode: string;
                        birthDate: string;
                        birthDepartmentCode: string;
                        birthName: string;
                        civility: string;
                        email: string;
                        firstNames: string;
                        iban: string;
                        mobilePhone: string;
                        usageName: unknown;
                    };
                    filledAt: string;
                    linkId: string;
                    sapDeclarationNumber: string;
                    updatedAt: string;
                };
            };
            "GET /admin/urssaf-payments": {
                reponse: {
                    amountCents: number;
                    awaitingInvoice: boolean;
                    booking: {
                        chefName: string;
                        chefNovaCode: string;
                        chefProfileId: string;
                        clientName: string;
                        id: string;
                        reference: string;
                    };
                    createdAt: string;
                    debitedCents: number;
                    externalReference: string;
                    failureReason: unknown;
                    gateway: string;
                    paidAt: unknown;
                    paymentId: string;
                    sapDeclarationNumber: string;
                    status: string;
                    transmittedAt: string;
                    unpaid: unknown;
                    urssafReference: unknown;
                }[];
            };
            "GET /admin/urssaf/calls": {
                reponse: {
                    items: {
                        at: string;
                        attempts: number;
                        correlationId: string;
                        durationMs: number;
                        errorCode: string;
                        errorMessage: string;
                        httpStatus: number;
                        id: string;
                        method: string;
                        mode: string;
                        operation: string;
                        outcome: string;
                        path: string;
                        paymentIds: unknown[];
                        payments: unknown[];
                        urssafRequestId: string;
                        user: {
                            id: string;
                            name: string;
                        };
                        userId: string;
                    }[];
                    page: number;
                    pageSize: number;
                    total: number;
                };
            };
            "GET /admin/urssaf/clients": {
                reponse: {
                    counts: {
                        active: number;
                        all: number;
                        blocked: number;
                        form_missing: number;
                        pending: number;
                        registration_failed: number;
                        to_register: number;
                    };
                    items: {
                        askedAt: unknown;
                        dossierFilledAt: string;
                        lastCall: {
                            at: string;
                            durationMs: number;
                            errorCode: unknown;
                            errorMessage: unknown;
                            httpStatus: number;
                            operation: string;
                            outcome: string;
                        };
                        links: {
                            active: number;
                            pending: number;
                            refused: number;
                        };
                        name: string;
                        registration: {
                            failedAttempts: number;
                            lastError: {
                                at: string;
                                code: string;
                                message: string;
                            };
                            registered: boolean;
                            registeredAt: unknown;
                        };
                        registrationRequestedAt: unknown;
                        state: string;
                        transmission: unknown;
                        userId: string;
                    }[];
                    page: number;
                    pageSize: number;
                    total: number;
                };
            };
            "GET /admin/urssaf/clients/{userId}/check": {
                reponse: {
                    corrections: {
                        at: string;
                        by: string;
                        clientAgreed: boolean;
                        fields: string[];
                    }[];
                    filled: boolean;
                    filledAt: string;
                    ibanLast4: string;
                    problems: {
                        code: string;
                        field: string;
                    }[];
                    registered: boolean;
                };
            };
            "GET /admin/urssaf/clients/{userId}/dossier": {
                reponse: {
                    chefNovaCode: unknown;
                    chefProfileId: unknown;
                    clientId: string;
                    dossier: {
                        accountHolder: string;
                        address: {
                            city: string;
                            countryCode: string;
                            line1: string;
                            line2: unknown;
                            postalCode: string;
                        };
                        bic: string;
                        birthCommuneCode: string;
                        birthCommuneName: string;
                        birthCountryCode: string;
                        birthDate: string;
                        birthDepartmentCode: string;
                        birthName: string;
                        civility: string;
                        email: string;
                        firstNames: string;
                        iban: string;
                        mobilePhone: string;
                        usageName: unknown;
                    };
                    filledAt: string;
                    linkId: unknown;
                    sapDeclarationNumber: string;
                    updatedAt: string;
                };
            };
            "GET /admin/urssaf/overview": {
                reponse: {
                    callsApi: boolean;
                    clients: {
                        awaitingAcceptance: number;
                        dossiers: number;
                        registered: number;
                    };
                    failedCallsLast24h: number;
                    lastRunAt: string;
                    mode: string;
                    nextRunAt: string;
                    requests: {
                        amount: {
                            htCents: number;
                            ttcCents: number;
                            vatRateBps: number;
                        };
                        inProgress: number;
                    };
                };
            };
            "GET /admin/urssaf/requests": {
                reponse: {
                    counts: {
                        all: number;
                        awaiting_invoice: number;
                        deferred: number;
                        in_progress: number;
                        paid: number;
                        refused: number;
                        sending: number;
                    };
                    items: {
                        amount: {
                            htCents: number;
                            ttcCents: number;
                            vatRateBps: number;
                        };
                        booking: {
                            chefName: string;
                            chefProfileId: string;
                            clientId: string;
                            clientName: string;
                            id: string;
                            reference: string;
                            startsAt: string;
                        };
                        createdAt: string;
                        failureReason: unknown;
                        gateway: string;
                        invoiceNumber: string;
                        lastCall: {
                            at: string;
                            durationMs: number;
                            errorCode: unknown;
                            errorMessage: unknown;
                            httpStatus: number;
                            operation: string;
                            outcome: string;
                        };
                        lastDeferredAt: string;
                        paidAt: unknown;
                        paymentId: string;
                        sendAttempts: number;
                        state: string;
                        urssafReference: string;
                        urssafStatus: {
                            at: string;
                            code: string;
                            label: string;
                        };
                    }[];
                    page: number;
                    pageSize: number;
                    total: number;
                };
            };
            "GET /admin/urssaf/requests/{paymentId}": {
                reponse: {
                    amount: {
                        htCents: number;
                        ttcCents: number;
                        vatRateBps: number;
                    };
                    booking: {
                        chefName: string;
                        chefProfileId: string;
                        clientId: string;
                        clientName: string;
                        id: string;
                        reference: string;
                        startsAt: string;
                    };
                    calls: {
                        at: string;
                        attempts: number;
                        correlationId: string;
                        durationMs: number;
                        errorCode: string;
                        errorMessage: string;
                        httpStatus: number;
                        id: string;
                        method: string;
                        mode: string;
                        operation: string;
                        outcome: string;
                        path: string;
                        paymentIds: string[];
                        payments: unknown[];
                        urssafRequestId: string;
                        user: {
                            id: string;
                            name: string;
                        };
                        userId: string;
                    }[];
                    createdAt: string;
                    failureReason: unknown;
                    gateway: string;
                    history: {
                        at: string;
                        code: string;
                        kind: string;
                        label: string;
                        outcome: string;
                    }[];
                    invoiceNumber: string;
                    lastCall: {
                        at: string;
                        durationMs: number;
                        errorCode: unknown;
                        errorMessage: unknown;
                        httpStatus: number;
                        operation: string;
                        outcome: string;
                    };
                    lastDeferredAt: string;
                    paidAt: unknown;
                    paymentId: string;
                    sendAttempts: number;
                    state: string;
                    urssafReference: string;
                    urssafStatus: {
                        at: string;
                        code: string;
                        label: string;
                    };
                };
            };
            "GET /admin/users": {
                reponse: components["schemas"]["PaginatedAdminUsersDto"];
            };
            "GET /chef-missions/{id}/conservation": {
                reponse: {
                    bookingId: string;
                    dishes: {
                        eatBefore: {
                            date: string;
                            fridgeAlert: boolean;
                            fridgeDays: number;
                            proposed: string;
                            setAt: unknown;
                            setByChef: boolean;
                        };
                        mealId: string;
                        name: string;
                        notes: {
                            reheating: unknown;
                            storage: string;
                        };
                        reheating: {
                            container: unknown;
                            instructions: string;
                            modes: string[];
                        };
                        storage: {
                            container: string;
                            days: number;
                            freezable: boolean;
                            freezerMonths: number;
                            method: string;
                            thawing: string;
                        };
                    }[];
                    fridgeAlertDays: number;
                    history: {
                        changedAt: string;
                        changedBy: {
                            id: string;
                            name: string;
                            role: string;
                        };
                        mealId: string;
                        value: string;
                    }[];
                    startsAt: string;
                    status: string;
                };
            };
            "GET /chef-missions/{id}/dishes/{dishId}/recipe-sheet": {
                reponse: {
                    dish: {
                        allergens: string[];
                        allergensNone: boolean;
                        category: string;
                        country: string;
                        customAllergens: unknown[];
                        customDiets: unknown[];
                        diets: string[];
                        id: string;
                        name: string;
                    };
                    missionId: string;
                    portions: number;
                    recipe: {
                        ingredients: {
                            aisle: string;
                            allergens: unknown[];
                            catalogIngredientId: string;
                            fixedQuantity: boolean;
                            group: unknown;
                            hiddenFromClient: boolean;
                            incomplete: boolean;
                            link: unknown;
                            name: string;
                            optional: boolean;
                            precision: string;
                            preparation: unknown;
                            qty: number;
                            rawText: unknown;
                            toVerify: boolean;
                            unit: string;
                        }[];
                        reheating: {
                            container: unknown;
                            minutes: number;
                            mode: string;
                            modes: string[];
                            note: string;
                            temperature: number;
                        };
                        steps: {
                            durationMinutes: number;
                            order: number;
                            text: string;
                            type: string;
                        }[];
                        storage: {
                            container: string;
                            days: number;
                            freezable: boolean;
                            freezerMonths: number;
                            method: string;
                            thawing: string;
                        };
                    };
                    version: {
                        current: number;
                        newerAvailable: boolean;
                        pinned: number;
                    };
                };
            };
            "GET /chef-missions/{id}/shopping-list": {
                reponse: {
                    changesSinceSent: {
                        added: unknown[];
                        changed: {
                            after: {
                                aisle: string;
                                edited: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            };
                            before: {
                                aisle: string;
                                edited: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            };
                        }[];
                        removed: unknown[];
                    };
                    deadline: string;
                    finalReceivedAt: unknown;
                    generatedAt: string;
                    groups: {
                        aisle: string;
                        lines: {
                            alreadyHave: boolean;
                            chefReply: unknown;
                            comment: unknown;
                            edited: boolean;
                            haveQty: unknown;
                            name: string;
                            providedByChef: boolean;
                            qty: number;
                            toBuyQty: number;
                            unit: string;
                        }[];
                    }[];
                    marksUpdatedAt: string;
                    missionId: string;
                    pendingChanges: boolean;
                    persons: number;
                    sentAt: string;
                    shoppingByClient: boolean;
                    status: string;
                    version: number;
                };
            };
            "GET /me": {
                reponse: components["schemas"]["MeResponseDto"];
            };
            "GET /pricing-rules": {
                reponse: {
                    commissionBps: number;
                    ownClientCommissionBps: number;
                    saleVatRateBps: number;
                    supplements: {
                        extraMealCents: number;
                        extraPersonCents: number;
                        includedPersons: number;
                    };
                    taxCreditBps: number;
                };
            };
            "GET /referentials/aisles": {
                reponse: {
                    aisles: {
                        code: string;
                        label: string;
                    }[];
                    updatedAt: string;
                };
            };
            "GET /referentials/allergens": {
                reponse: unknown;
            };
            "GET /referentials/communes": {
                reponse: unknown;
            };
            "GET /referentials/computed-diets": {
                reponse: unknown;
            };
            "GET /referentials/diets": {
                reponse: unknown;
            };
            "GET /referentials/dish-categories": {
                reponse: unknown;
            };
            "GET /referentials/languages": {
                reponse: unknown;
            };
            "GET /referentials/recipe-profiles": {
                reponse: {
                    profiles: {
                        code: string;
                        label: string;
                    }[];
                    updatedAt: string;
                };
            };
            "GET /referentials/regions": {
                reponse: unknown;
            };
            "GET /referentials/regions/{code}/communes": {
                reponse: unknown;
            };
            "GET /referentials/reheat-modes": {
                reponse: {
                    modes: {
                        code: string;
                        label: string;
                    }[];
                    updatedAt: string;
                };
            };
            "GET /referentials/step-types": {
                reponse: unknown;
            };
            "GET /referentials/units": {
                reponse: unknown;
            };
            "GET /service-offers/{id}/price": {
                reponse: {
                    amountAfterTax: number;
                    amountTtc: number;
                    coveredPortions: number;
                    currency: string;
                    extraMealsCents: number;
                    extraPersonsCents: number;
                    extraPortionsCents: number;
                    priceCents: number;
                    rules: {
                        extraMealCents: number;
                        extraPersonCents: number;
                        extraPortionCents: number;
                        includedPersons: number;
                        includedPortions: number;
                    };
                    serviceOfferId: string;
                    shoppingFeeCents: number;
                };
            };
            "PATCH /admin/bookings/{id}": {
                corps: components["schemas"]["AdminUpdateBookingDto"];
                reponse: {
                    addressLine: string;
                    allergies: string[];
                    amountAfterTax: number;
                    amountTtc: number;
                    arrivedAt: unknown;
                    bookingDate: string;
                    chef: {
                        displayName: string;
                        id: string;
                    };
                    city: string;
                    client: {
                        avatarUrl: unknown;
                        email: string;
                        id: string;
                        name: string;
                    };
                    collectedNetCents: number;
                    commissionCents: number;
                    commissionEstimated: boolean;
                    createdAt: string;
                    currency: string;
                    diets: string[];
                    endsAt: string;
                    extraMeals: number;
                    extraMealsCents: number;
                    extraPersonsCents: number;
                    extraPortionsCents: number;
                    id: string;
                    meals: {
                        mealId: string;
                        name: string;
                        portions: number;
                        recipeVersion: number;
                    }[];
                    mealsCount: number;
                    netCents: number;
                    notes: string;
                    paidCents: number;
                    paymentMethods: string[];
                    persons: number;
                    photos: unknown[];
                    priceCents: number;
                    reference: string;
                    reschedule: unknown;
                    serviceOffer: {
                        id: string;
                        name: string;
                    };
                    shoppingByClient: boolean;
                    shoppingFeeCents: number;
                    startsAt: string;
                    status: string;
                    timeSlot: string;
                    vatCents: number;
                };
            };
            "PATCH /admin/chef-applications/{id}/documents/{type}": {
                corps: components["schemas"]["DecideDocumentDto"];
                reponse: {
                    canApprove: boolean;
                    document: {
                        decidedAt: string;
                        decidedBy: {
                            id: string;
                            name: string;
                        };
                        expiresOn: string;
                        family: string;
                        fileName: string;
                        label: string;
                        reason: string;
                        reasonCode: string;
                        sizeBytes: number;
                        status: string;
                        submittedAt: string;
                        type: string;
                        version: number;
                    };
                    dossierStatus: string;
                };
            };
            "PATCH /admin/chefs/{id}/sap-external-status": {
                corps: components["schemas"]["UpdateSapExternalStatusDto"];
                reponse: components["schemas"]["SapProfileDto"];
            };
            "PATCH /admin/chefs/{id}/tier": {
                corps: components["schemas"]["UpdateChefTierDto"];
                reponse: {
                    application: {
                        decidedAt: string;
                        id: string;
                        reference: string;
                        status: string;
                        submittedAt: string;
                    };
                    autoSuspendedAt: unknown;
                    avatarUrl: unknown;
                    bio: string;
                    calendarConnected: boolean;
                    city: string;
                    counts: {
                        completedBookings: number;
                        publishedDishes: number;
                        publishedMenus: number;
                        upcomingBookings: number;
                    };
                    createdAt: string;
                    displayName: string;
                    email: string;
                    fullName: string;
                    id: string;
                    isActive: boolean;
                    isVerified: boolean;
                    pausedAt: unknown;
                    payoutsConnected: boolean;
                    phone: string;
                    reactivatedPendingReview: boolean;
                    regions: {
                        code: string;
                        label: string;
                    }[];
                    sapDeclarationNumber: unknown;
                    sapPath: string;
                    serviceRadiusKm: number;
                    state: string;
                    subscription: {
                        billed: boolean;
                        plan: string;
                    };
                    tier: string;
                    tierLabel: string;
                    urssafTiersPrestationStatus: string;
                    userId: string;
                    zones: {
                        cities: {
                            dept: string;
                            insee: string;
                            name: string;
                        }[];
                        regionCode: string;
                        regionLabel: string;
                        scope: string;
                    }[];
                };
            };
            "PATCH /admin/chefs/{id}/verification": {
                corps: components["schemas"]["UpdateChefVerificationDto"];
                reponse: components["schemas"]["ChefProfileDto"];
            };
            "PATCH /admin/chefs/{id}/zones": {
                corps: components["schemas"]["UpdateChefZonesDto"];
                reponse: {
                    application: {
                        decidedAt: string;
                        id: string;
                        reference: string;
                        status: string;
                        submittedAt: string;
                    };
                    autoSuspendedAt: unknown;
                    avatarUrl: unknown;
                    bio: string;
                    calendarConnected: boolean;
                    city: string;
                    counts: {
                        completedBookings: number;
                        publishedDishes: number;
                        publishedMenus: number;
                        upcomingBookings: number;
                    };
                    createdAt: string;
                    displayName: string;
                    email: string;
                    fullName: string;
                    id: string;
                    isActive: boolean;
                    isVerified: boolean;
                    pausedAt: unknown;
                    payoutsConnected: boolean;
                    phone: string;
                    reactivatedPendingReview: boolean;
                    regions: {
                        code: string;
                        label: string;
                    }[];
                    sapDeclarationNumber: unknown;
                    sapPath: string;
                    serviceRadiusKm: number;
                    state: string;
                    subscription: {
                        billed: boolean;
                        plan: string;
                    };
                    tier: string;
                    tierLabel: string;
                    urssafTiersPrestationStatus: string;
                    userId: string;
                    zones: {
                        cities: {
                            dept: string;
                            insee: string;
                            name: string;
                        }[];
                        regionCode: string;
                        regionLabel: string;
                        scope: string;
                    }[];
                };
            };
            "PATCH /admin/clients/{id}": {
                corps: components["schemas"]["UpdateAdminClientDto"];
                reponse: components["schemas"]["AdminClientDto"];
            };
            "PATCH /admin/contact-messages/{id}": {
                corps: components["schemas"]["UpdateContactMessageDto"];
                reponse: {
                    createdAt: string;
                    email: string;
                    id: string;
                    message: string;
                    name: string;
                    phone: string;
                    replies: unknown[];
                    source: string;
                    status: string;
                    subject: string;
                };
            };
            "PATCH /admin/dishes/{id}/moderation": {
                corps: components["schemas"]["ModerationDto"];
                reponse: {
                    addedAllergens: unknown[];
                    allergens: string[];
                    allergensNone: boolean;
                    allergenSources: {
                        celery: string[];
                    };
                    calories: number;
                    category: string;
                    chef: {
                        displayName: string;
                        id: string;
                    };
                    chefProfileId: string;
                    conditionalAllergens: unknown[];
                    continent: string;
                    cookMinutes: number;
                    country: string;
                    createdAt: string;
                    customAllergens: string[];
                    customDiets: unknown[];
                    description: string;
                    diets: string[];
                    difficulty: string;
                    id: string;
                    imageUrl: unknown;
                    isFeatured: boolean;
                    lockVersion: number;
                    moderation: {
                        at: string;
                        reason: string;
                        reasonCode: string;
                    };
                    name: string;
                    origin: string;
                    portions: number;
                    prepMinutes: number;
                    publishedAt: string;
                    recipe: {
                        ingredients: {
                            aisle: string;
                            allergens: unknown[];
                            catalogIngredientId: string;
                            fixedQuantity: boolean;
                            group: unknown;
                            hiddenFromClient: boolean;
                            incomplete: boolean;
                            link: unknown;
                            name: string;
                            optional: boolean;
                            precision: string;
                            preparation: unknown;
                            qty: number;
                            rawText: unknown;
                            toVerify: boolean;
                            unit: string;
                        }[];
                        reheating: {
                            container: unknown;
                            minutes: number;
                            mode: string;
                            modes: string[];
                            note: string;
                            temperature: number;
                        };
                        steps: {
                            durationMinutes: number;
                            order: number;
                            text: string;
                            type: string;
                        }[];
                        storage: {
                            container: string;
                            days: number;
                            freezable: boolean;
                            freezerMonths: number;
                            method: string;
                            thawing: string;
                        };
                    };
                    recipeComplete: boolean;
                    recipeVersion: number;
                    review: {
                        pendingSince: unknown;
                        reason: unknown;
                        reviewedAt: string;
                    };
                    sourceChangedAt: unknown;
                    status: string;
                    updatedAt: string;
                    usage: {
                        bookings: number;
                        menus: number;
                    };
                };
            };
            "PATCH /admin/ingredients/{id}": {
                corps: components["schemas"]["UpdateCatalogIngredientDto"];
                reponse: {
                    ingredient: {
                        aisle: string;
                        aliases: string[];
                        allergens: unknown[];
                        allergensNone: boolean;
                        carryPending: boolean;
                        chef: unknown;
                        createdAt: string;
                        diets: string[];
                        id: string;
                        isBasic: boolean;
                        name: string;
                        private: boolean;
                        reviewedAt: unknown;
                        seasonMonths: number[];
                        status: string;
                        updatedAt: string;
                    };
                    propagation: {
                        chefs: number;
                        dishes: number;
                        failed: number;
                        reverified: number;
                        skipped: number;
                    };
                };
            };
            "PATCH /admin/meals/{id}": {
                corps: components["schemas"]["UpdateMealDto"];
                reponse: components["schemas"]["MealResponseDto"];
            };
            "PATCH /admin/menu-weeks/{id}": {
                corps: components["schemas"]["UpdateMenuWeekDto"];
                reponse: {
                    createdAt: string;
                    id: string;
                    meals: {
                        meal: {
                            addedAllergens: string[];
                            allergens: string[];
                            allergensNone: boolean;
                            calories: number;
                            category: string;
                            chefProfileId: unknown;
                            conditionalAllergens: unknown[];
                            continent: string;
                            cookTime: number;
                            country: string;
                            createdAt: string;
                            createdByUserId: string;
                            customAllergens: unknown[];
                            customDiets: unknown[];
                            description: string;
                            dietaryTags: string[];
                            difficulty: string;
                            id: string;
                            imageUrl: unknown;
                            ingredients: {
                                aisle: string;
                                allergens: unknown[];
                                catalogIngredientId: string;
                                incomplete: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            }[];
                            isFeatured: boolean;
                            name: string;
                            offeredToChefProfileId: unknown;
                            portions: number;
                            prepTime: number;
                            publishedAt: string;
                            reheating: {
                                container: unknown;
                                minutes: number;
                                mode: string;
                                modes: string[];
                                note: unknown;
                                temperature: number;
                            };
                            status: string;
                            steps: {
                                durationMinutes: number;
                                order: number;
                                text: string;
                                type: string;
                            }[];
                            storage: {
                                container: unknown;
                                days: number;
                                freezable: boolean;
                                freezerMonths: unknown;
                                method: string;
                                thawing: unknown;
                            };
                            updatedAt: string;
                        };
                        mealId: string;
                        menuWeekId: string;
                    }[];
                    publishedAt: string;
                    updatedAt: string;
                    weekNumber: number;
                    year: number;
                };
            };
            "PATCH /admin/menus/{id}": {
                corps: components["schemas"]["UpdateLabsFoodMenuDto"];
                reponse: {
                    createdAt: string;
                    createdByUserId: string;
                    dishes: {
                        addedAllergens: unknown[];
                        allergens: string[];
                        allergensNone: boolean;
                        allergenSources: {
                            celery: string[];
                        };
                        calories: number;
                        category: string;
                        conditionalAllergens: unknown[];
                        continent: string;
                        cookMinutes: number;
                        country: string;
                        createdAt: string;
                        customAllergens: string[];
                        customDiets: unknown[];
                        description: string;
                        diets: string[];
                        difficulty: string;
                        id: string;
                        imageUrl: unknown;
                        isFeatured: boolean;
                        lockVersion: number;
                        moderation: unknown;
                        name: string;
                        origin: string;
                        portions: number;
                        prepMinutes: number;
                        publishedAt: string;
                        recipe: {
                            ingredients: {
                                aisle: string;
                                allergens: unknown[];
                                catalogIngredientId: string;
                                fixedQuantity: boolean;
                                group: unknown;
                                hiddenFromClient: boolean;
                                incomplete: boolean;
                                link: unknown;
                                name: string;
                                optional: boolean;
                                precision: string;
                                preparation: unknown;
                                qty: number;
                                rawText: unknown;
                                toVerify: boolean;
                                unit: string;
                            }[];
                            reheating: {
                                container: unknown;
                                minutes: number;
                                mode: string;
                                modes: string[];
                                note: string;
                                temperature: number;
                            };
                            steps: {
                                durationMinutes: number;
                                order: number;
                                text: string;
                                type: string;
                            }[];
                            storage: {
                                container: string;
                                days: number;
                                freezable: boolean;
                                freezerMonths: number;
                                method: string;
                                thawing: string;
                            };
                        };
                        recipeComplete: boolean;
                        recipeVersion: number;
                        sourceChangedAt: unknown;
                        status: string;
                        updatedAt: string;
                    }[];
                    id: string;
                    imageUrl: unknown;
                    moderation: unknown;
                    offeredToChefProfileId: unknown;
                    period: string;
                    pitch: string;
                    publishedAt: string;
                    shoppingIncluded: boolean;
                    status: string;
                    title: string;
                    updatedAt: string;
                };
            };
            "PATCH /admin/menus/{id}/moderation": {
                corps: components["schemas"]["ModerationDto"];
                reponse: {
                    chefProfileId: string;
                    createdAt: string;
                    dishes: {
                        addedAllergens: unknown[];
                        allergens: string[];
                        allergensNone: boolean;
                        allergenSources: {
                            celery: string[];
                        };
                        calories: number;
                        category: string;
                        conditionalAllergens: unknown[];
                        continent: string;
                        cookMinutes: number;
                        country: string;
                        createdAt: string;
                        customAllergens: string[];
                        customDiets: unknown[];
                        description: string;
                        diets: string[];
                        difficulty: string;
                        id: string;
                        imageUrl: unknown;
                        isFeatured: boolean;
                        lockVersion: number;
                        moderation: unknown;
                        name: string;
                        origin: string;
                        portions: number;
                        prepMinutes: number;
                        publishedAt: string;
                        recipe: {
                            ingredients: {
                                aisle: string;
                                allergens: unknown[];
                                catalogIngredientId: string;
                                fixedQuantity: boolean;
                                group: unknown;
                                hiddenFromClient: boolean;
                                incomplete: boolean;
                                link: unknown;
                                name: string;
                                optional: boolean;
                                precision: string;
                                preparation: unknown;
                                qty: number;
                                rawText: unknown;
                                toVerify: boolean;
                                unit: string;
                            }[];
                            reheating: {
                                container: unknown;
                                minutes: number;
                                mode: string;
                                modes: string[];
                                note: string;
                                temperature: number;
                            };
                            steps: {
                                durationMinutes: number;
                                order: number;
                                text: string;
                                type: string;
                            }[];
                            storage: {
                                container: string;
                                days: number;
                                freezable: boolean;
                                freezerMonths: number;
                                method: string;
                                thawing: string;
                            };
                        };
                        recipeComplete: boolean;
                        recipeVersion: number;
                        sourceChangedAt: unknown;
                        status: string;
                        updatedAt: string;
                    }[];
                    id: string;
                    imageUrl: unknown;
                    moderation: unknown;
                    period: string;
                    pitch: string;
                    publishedAt: string;
                    shoppingIncluded: boolean;
                    status: string;
                    title: string;
                    updatedAt: string;
                };
            };
            "PATCH /admin/payment-incidents/{id}": {
                corps: components["schemas"]["UpdatePaymentIncidentDto"];
                reponse: {
                    amountCents: number;
                    amountHtCents: number;
                    amountVatCents: number;
                    booking: {
                        clientName: string;
                        id: string;
                        reference: string;
                    };
                    chef: {
                        id: string;
                        name: string;
                    };
                    chefShareCents: number;
                    createdAt: string;
                    creditNoteDue: boolean;
                    creditNoteNumber: unknown;
                    fault: unknown;
                    faultDue: boolean;
                    id: string;
                    invoiceNumber: string;
                    kind: string;
                    paymentMethod: string;
                    reason: unknown;
                    recoveryReference: unknown;
                    recoveryStatus: string;
                    status: string;
                    subject: string;
                    vatRateBps: number;
                };
            };
            "PATCH /admin/promo-codes/{id}": {
                corps: components["schemas"]["UpdatePromoCodeDto"];
            };
            "PATCH /admin/quotes/{id}": {
                corps: components["schemas"]["UpdateQuoteAdminDto"];
                reponse: {
                    activeOffer: unknown;
                    address: {
                        city: string;
                        line: string;
                        postalCode: string;
                    };
                    allergies: string[];
                    assignedChef: {
                        chefProfileId: string;
                        displayName: string;
                        userId: string;
                    };
                    assignedChefUserId: string;
                    booking: unknown;
                    brief: string;
                    budgetCents: number;
                    chef: {
                        avatarUrl: unknown;
                        chefProfileId: string;
                        city: string;
                        displayName: string;
                        userId: string;
                    };
                    chefDeclinedAt: unknown;
                    clientId: string;
                    createdAt: string;
                    cuisine: string;
                    desiredDate: string;
                    diet: string[];
                    endTime: string;
                    id: string;
                    mealsCount: number;
                    occasion: string;
                    offers: unknown[];
                    persons: number;
                    reference: string;
                    startTime: string;
                    status: string;
                    timeSlot: string;
                    title: string;
                    updatedAt: string;
                };
            };
            "PATCH /admin/reviews/{id}/moderation": {
                corps: components["schemas"]["ModerateReviewDto"];
            };
            "PATCH /admin/service-offers/{id}": {
                corps: components["schemas"]["UpdateServiceOfferDto"];
                reponse: {
                    active: boolean;
                    currency: string;
                    description: unknown;
                    durationMinutes: number;
                    extraPersonCents: number;
                    extraPortionCents: number;
                    id: string;
                    includedPersons: number;
                    includedPortions: number;
                    mealsIncluded: number;
                    name: string;
                    priceCents: number;
                    shoppingFeeCents: number;
                    shoppingIncluded: boolean;
                    supplements: {
                        extraPersonCents: number;
                        extraPortionCents: number;
                        includedPersons: number;
                        includedPortions: number;
                    };
                };
            };
            "PATCH /admin/settings/commission": {
                corps: components["schemas"]["UpdateCommissionDto"];
                reponse: {
                    commissionBps: number;
                    updatedAt: string;
                };
            };
            "PATCH /chef-missions/{id}/dish-portions": {
                corps: components["schemas"]["PatchDishPortionsDto"];
                reponse: {
                    changesSinceSent: {
                        added: unknown[];
                        changed: {
                            after: {
                                aisle: string;
                                edited: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            };
                            before: {
                                aisle: string;
                                edited: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            };
                        }[];
                        removed: unknown[];
                    };
                    deadline: string;
                    finalReceivedAt: unknown;
                    generatedAt: string;
                    groups: {
                        aisle: string;
                        lines: {
                            alreadyHave: boolean;
                            chefReply: unknown;
                            comment: unknown;
                            edited: boolean;
                            haveQty: unknown;
                            name: string;
                            providedByChef: boolean;
                            qty: number;
                            toBuyQty: number;
                            unit: string;
                        }[];
                    }[];
                    marksUpdatedAt: string;
                    missionId: string;
                    pendingChanges: boolean;
                    persons: number;
                    sentAt: string;
                    shoppingByClient: boolean;
                    status: string;
                    version: number;
                };
            };
            "PATCH /chef-missions/{id}/shopping-list/replies": {
                corps: components["schemas"]["PatchShoppingRepliesDto"];
                reponse: {
                    changesSinceSent: {
                        added: unknown[];
                        changed: {
                            after: {
                                aisle: string;
                                edited: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            };
                            before: {
                                aisle: string;
                                edited: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            };
                        }[];
                        removed: unknown[];
                    };
                    deadline: string;
                    finalReceivedAt: unknown;
                    generatedAt: string;
                    groups: {
                        aisle: string;
                        lines: {
                            alreadyHave: boolean;
                            chefReply: unknown;
                            comment: unknown;
                            edited: boolean;
                            haveQty: unknown;
                            name: string;
                            providedByChef: boolean;
                            qty: number;
                            toBuyQty: number;
                            unit: string;
                        }[];
                    }[];
                    marksUpdatedAt: string;
                    missionId: string;
                    pendingChanges: boolean;
                    persons: number;
                    sentAt: string;
                    shoppingByClient: boolean;
                    status: string;
                    version: number;
                };
            };
            "POST /admin/booking-series/{id}/pause": {
                corps: components["schemas"]["PauseSeriesDto"];
                reponse: {
                    chef: {
                        displayName: string;
                        id: string;
                    };
                    client: {
                        id: string;
                        name: string;
                    };
                    createdAt: string;
                    dates: {
                        booking: {
                            id: string;
                            reference: string;
                        };
                        confirmBy: unknown;
                        confirmFrom: unknown;
                        endsAt: string;
                        id: string;
                        plannedOn: string;
                        proposedByChef: boolean;
                        startsAt: string;
                        state: string;
                    }[];
                    durationMinutes: number;
                    endedAt: unknown;
                    endedBy: unknown;
                    everyWeeks: number;
                    id: string;
                    mealsCount: number;
                    pausedUntil: unknown;
                    persons: number;
                    serviceOffer: {
                        id: string;
                        mealsIncluded: number;
                        name: string;
                    };
                    startMinute: number;
                    startsOn: string;
                    weekday: number;
                };
            };
            "POST /admin/booking-series/{id}/resume": {
                reponse: {
                    chef: {
                        displayName: string;
                        id: string;
                    };
                    client: {
                        id: string;
                        name: string;
                    };
                    createdAt: string;
                    dates: {
                        booking: {
                            id: string;
                            reference: string;
                        };
                        confirmBy: unknown;
                        confirmFrom: unknown;
                        endsAt: string;
                        id: string;
                        plannedOn: string;
                        proposedByChef: boolean;
                        startsAt: string;
                        state: string;
                    }[];
                    durationMinutes: number;
                    endedAt: unknown;
                    endedBy: unknown;
                    everyWeeks: number;
                    id: string;
                    mealsCount: number;
                    pausedUntil: unknown;
                    persons: number;
                    serviceOffer: {
                        id: string;
                        mealsIncluded: number;
                        name: string;
                    };
                    startMinute: number;
                    startsOn: string;
                    weekday: number;
                };
            };
            "POST /admin/booking-series/{id}/stop": {
                reponse: {
                    chef: {
                        displayName: string;
                        id: string;
                    };
                    client: {
                        id: string;
                        name: string;
                    };
                    createdAt: string;
                    dates: {
                        booking: {
                            id: string;
                            reference: string;
                        };
                        confirmBy: unknown;
                        confirmFrom: unknown;
                        endsAt: string;
                        id: string;
                        plannedOn: string;
                        proposedByChef: boolean;
                        startsAt: string;
                        state: string;
                    }[];
                    durationMinutes: number;
                    endedAt: unknown;
                    endedBy: unknown;
                    everyWeeks: number;
                    id: string;
                    mealsCount: number;
                    pausedUntil: unknown;
                    persons: number;
                    serviceOffer: {
                        id: string;
                        mealsIncluded: number;
                        name: string;
                    };
                    startMinute: number;
                    startsOn: string;
                    weekday: number;
                };
            };
            "POST /admin/bookings": {
                corps: components["schemas"]["NewBookingForClientDto"];
                reponse: {
                    addressLine: string;
                    allergies: string[];
                    amountAfterTax: number;
                    amountTtc: number;
                    arrivedAt: unknown;
                    bookingDate: string;
                    chef: {
                        displayName: string;
                        id: string;
                    };
                    city: string;
                    client: {
                        avatarUrl: unknown;
                        email: string;
                        id: string;
                        name: string;
                    };
                    collectedNetCents: number;
                    commissionCents: number;
                    commissionEstimated: boolean;
                    createdAt: string;
                    currency: string;
                    diets: string[];
                    endsAt: string;
                    extraMeals: number;
                    extraMealsCents: number;
                    extraPersonsCents: number;
                    extraPortionsCents: number;
                    id: string;
                    meals: {
                        mealId: string;
                        name: string;
                        portions: number;
                        recipeVersion: number;
                    }[];
                    mealsCount: number;
                    netCents: number;
                    notes: string;
                    paidCents: number;
                    paymentMethods: string[];
                    persons: number;
                    photos: unknown[];
                    priceCents: number;
                    reference: string;
                    reschedule: unknown;
                    serviceOffer: {
                        id: string;
                        name: string;
                    };
                    shoppingByClient: boolean;
                    shoppingFeeCents: number;
                    startsAt: string;
                    status: string;
                    timeSlot: string;
                    vatCents: number;
                };
            };
            "POST /admin/bookings/{id}/groceries/lines/{lineId}/decision": {
                corps: components["schemas"]["DecideLineDto"];
            };
            "POST /admin/bookings/{id}/session-invoice/upload-url": {
                corps: components["schemas"]["SessionInvoiceUploadUrlDto"];
                reponse: {
                    expiresAt: string;
                    headers: {
                        "Content-Type": string;
                    };
                    method: string;
                    uploadId: string;
                    url: string;
                };
            };
            "POST /admin/bookings/{id}/shopping-list/regenerate": {
                reponse: {
                    bookingId: string;
                    generatedAt: string;
                    id: string;
                    items: {
                        aisle: string;
                        edited: boolean;
                        id: string;
                        name: string;
                        qty: number;
                        quantity: string;
                        removed: boolean;
                        shoppingListId: string;
                        unit: string;
                    }[];
                };
            };
            "POST /admin/bookings/issues/{issueId}/resolve": {
                corps: components["schemas"]["ResolveIssueDto"];
                reponse: {
                    id: string;
                    resolution: string;
                    resolvedAt: string;
                };
            };
            "POST /admin/cancellation-charges/{id}/waive": {
                corps: components["schemas"]["WaiveCancellationChargeDto"];
            };
            "POST /admin/cesu-payments/{id}/force-settle": {
                corps: components["schemas"]["ForceSettleCesuPaymentDto"];
                reponse: components["schemas"]["CesuPaymentDto"];
            };
            "POST /admin/chef-applications": {
                corps: components["schemas"]["CreateChefApplicationByAdminDto"];
            };
            "POST /admin/chef-applications/{id}/approve": {
                corps: components["schemas"]["ApproveApplicationDto"];
                reponse: {
                    application: {
                        approvedAt: string;
                        id: string;
                        status: string;
                    };
                    chefProfile: {
                        displayName: string;
                        id: string;
                        isActive: boolean;
                        isVerified: boolean;
                    };
                    user: {
                        clerkUserId: string;
                        email: string;
                        id: string;
                        role: string;
                    };
                };
            };
            "POST /admin/chef-applications/{id}/reject": {
                corps: components["schemas"]["RejectApplicationDto"];
                reponse: {
                    allowReapplyAfter: string;
                    id: string;
                    status: string;
                };
            };
            "POST /admin/chef-applications/{id}/request-changes": {
                corps: components["schemas"]["RequestChangesDto"];
                reponse: {
                    documentTypes: string[];
                    status: string;
                };
            };
            "POST /admin/chef-users/{id}/resend-invitation": {
                reponse: {
                    channel: string;
                    delivered: boolean;
                    expiresAt: string;
                    sentTo: string;
                };
            };
            "POST /admin/chefs/{id}/bank-account/decision": {
                corps: components["schemas"]["DecideBankAccountDto"];
            };
            "POST /admin/chefs/{id}/commissions/collect": {
                corps: components["schemas"]["CollectCommissionsDto"];
                reponse: {
                    debit: {
                        failureReason: unknown;
                        id: string;
                        status: string;
                    };
                    invoice: {
                        amountTtcCents: number;
                        id: string;
                        invoiceNumber: string;
                    };
                };
            };
            "POST /admin/clients/{id}/codes": {
                corps: components["schemas"]["ApplyCodeDto"];
            };
            "POST /admin/clients/{id}/codes/preview": {
                corps: components["schemas"]["ApplyCodeDto"];
            };
            "POST /admin/commission-invoices/{id}/retry-debit": {
                reponse: {
                    amountTtcCents: number;
                    attemptNumber: number;
                    clawbackWindowEndsAt: unknown;
                    commissionInvoiceId: string;
                    createdAt: string;
                    failureReason: unknown;
                    id: string;
                    initiatedAt: string;
                    settledAt: unknown;
                    status: string;
                    stripePaymentIntentId: string;
                    updatedAt: string;
                };
            };
            "POST /admin/commission-invoices/run-due": {
                corps: components["schemas"]["RunDueInvoicesDto"];
                reponse: components["schemas"]["RunDueInvoicesResultDto"];
            };
            "POST /admin/contact-messages/{id}/reply": {
                corps: components["schemas"]["ReplyContactMessageDto"];
                reponse: {
                    createdAt: string;
                    email: string;
                    id: string;
                    message: string;
                    name: string;
                    phone: string;
                    replies: {
                        body: string;
                        createdAt: string;
                        id: string;
                        sentByName: string;
                    }[];
                    source: string;
                    status: string;
                    subject: string;
                };
            };
            "POST /admin/content/review-batch": {
                corps: components["schemas"]["ReviewBatchDto"];
                reponse: {
                    done: {
                        id: string;
                        kind: string;
                    }[];
                    refused: {
                        code: string;
                        id: string;
                        kind: string;
                        message: string;
                    }[];
                };
            };
            "POST /admin/content/suspend-batch": {
                corps: components["schemas"]["ModerationBatchDto"];
                reponse: {
                    done: {
                        id: string;
                        kind: string;
                    }[];
                    refused: {
                        code: string;
                        id: string;
                        kind: string;
                        message: string;
                    }[];
                };
            };
            "POST /admin/conversations/{id}/attachments/upload-url": {
                corps: components["schemas"]["CreateAttachmentUploadDto"];
                reponse: {
                    expiresAt: string;
                    headers: {
                        "Content-Type": string;
                    };
                    method: string;
                    uploadId: string;
                    url: string;
                };
            };
            "POST /admin/conversations/{id}/messages": {
                corps: components["schemas"]["SendMessageDto"];
                reponse: {
                    attachments: {
                        fileName: string;
                        id: string;
                        mimeType: string;
                        sizeBytes: number;
                    }[];
                    body: string;
                    clientMessageId: string;
                    contactDetected: boolean;
                    conversationId: string;
                    createdAt: string;
                    id: string;
                    senderName: string;
                    senderRole: string;
                };
            };
            "POST /admin/conversations/support": {
                corps: components["schemas"]["OpenSupportConversationDto"];
                reponse: {
                    booking: unknown;
                    chef: unknown;
                    client: unknown;
                    contactFlaggedAt: unknown;
                    contactReleased: boolean;
                    createdAt: string;
                    id: string;
                    lastMessage: {
                        attachments: {
                            fileName: string;
                            id: string;
                            mimeType: string;
                            sizeBytes: number;
                        }[];
                        body: string;
                        clientMessageId: string;
                        contactDetected: boolean;
                        conversationId: string;
                        createdAt: string;
                        id: string;
                        senderName: string;
                        senderRole: string;
                    };
                    lastMessageAt: string;
                    supportUser: {
                        avatarUrl: unknown;
                        chefProfileId: unknown;
                        email: string;
                        name: string;
                        role: string;
                        userId: string;
                    };
                    type: string;
                    unreadCount: number;
                };
            };
            "POST /admin/dishes/{id}/review": {
                corps: components["schemas"]["ReviewDto"];
                reponse: {
                    id: string;
                    reviewedAt: string;
                    type: string;
                };
            };
            "POST /admin/gift-cards": {
                corps: components["schemas"]["IssueGiftCardDto"];
            };
            "POST /admin/groceries/disputes/{disputeId}/fault": {
                corps: components["schemas"]["DisputeFaultDto"];
            };
            "POST /admin/groceries/disputes/{disputeId}/recovered": {
                corps: components["schemas"]["DisputeRecoveredDto"];
            };
            "POST /admin/ingredients": {
                corps: components["schemas"]["CatalogIngredientDto"];
                reponse: {
                    aisle: string;
                    aliases: string[];
                    allergens: unknown[];
                    allergensNone: boolean;
                    carryPending: boolean;
                    chef: unknown;
                    createdAt: string;
                    diets: string[];
                    id: string;
                    isBasic: boolean;
                    name: string;
                    private: boolean;
                    reviewedAt: unknown;
                    seasonMonths: number[];
                    status: string;
                    updatedAt: string;
                };
            };
            "POST /admin/ingredients/{id}/merge": {
                corps: components["schemas"]["MergeIngredientDto"];
                reponse: {
                    ingredient: {
                        aisle: string;
                        aliases: string[];
                        allergens: unknown[];
                        allergensNone: boolean;
                        carryPending: boolean;
                        chef: unknown;
                        createdAt: string;
                        diets: string[];
                        id: string;
                        isBasic: boolean;
                        name: string;
                        private: boolean;
                        reviewedAt: unknown;
                        seasonMonths: number[];
                        status: string;
                        updatedAt: string;
                    };
                    propagation: {
                        chefs: number;
                        dishes: number;
                        failed: number;
                        reverified: number;
                        skipped: number;
                    };
                };
            };
            "POST /admin/ingredients/{id}/propagate": {
                reponse: {
                    chefs: number;
                    dishes: number;
                    failed: number;
                    reverified: number;
                    skipped: number;
                };
            };
            "POST /admin/ingredients/{id}/review": {
                reponse: {
                    aisle: string;
                    aliases: string[];
                    allergens: unknown[];
                    allergensNone: boolean;
                    carryPending: boolean;
                    chef: unknown;
                    createdAt: string;
                    diets: string[];
                    id: string;
                    isBasic: boolean;
                    name: string;
                    private: boolean;
                    reviewedAt: unknown;
                    seasonMonths: number[];
                    status: string;
                    updatedAt: string;
                };
            };
            "POST /admin/ingredients/{id}/validate": {
                reponse: {
                    ingredient: {
                        aisle: string;
                        aliases: string[];
                        allergens: unknown[];
                        allergensNone: boolean;
                        carryPending: boolean;
                        chef: unknown;
                        createdAt: string;
                        diets: string[];
                        id: string;
                        isBasic: boolean;
                        name: string;
                        private: boolean;
                        reviewedAt: string;
                        seasonMonths: number[];
                        status: string;
                        updatedAt: string;
                    };
                    propagation: unknown;
                };
            };
            "POST /admin/ingredients/complete-with-ai": {
                reponse: {
                    completed: number;
                    costMicroEur: number;
                    failed: unknown[];
                    remaining: number;
                };
            };
            "POST /admin/ingredients/import": {
                corps: components["schemas"]["ImportIngredientsDto"];
                reponse: {
                    created: number;
                    errors: {
                        line: number;
                        message: string;
                    }[];
                    propagation: {
                        chefs: number;
                        dishes: number;
                        failed: number;
                        reverified: number;
                        skipped: number;
                    };
                    unchanged: number;
                    updated: number;
                    updatedIds: string[];
                };
            };
            "POST /admin/ingredients/season-review": {
                reponse: {
                    due: boolean;
                    reason: unknown;
                    reviewedAt: string;
                    season: string;
                    seasonStartsAt: string;
                };
            };
            "POST /admin/meals": {
                corps: components["schemas"]["CreateMealDto"];
                reponse: components["schemas"]["MealResponseDto"];
            };
            "POST /admin/meals/{id}/offer": {
                corps: components["schemas"]["OfferDto"];
                reponse: {
                    id: string;
                    kind: string;
                    offeredToChefProfileId: string;
                };
            };
            "POST /admin/meals/{id}/photo/confirm": {
                corps: components["schemas"]["PhotoConfirmDto"];
                reponse: components["schemas"]["MealResponseDto"];
            };
            "POST /admin/meals/{id}/photo/upload-url": {
                corps: components["schemas"]["PhotoUploadDto"];
                reponse: {
                    expiresAt: string;
                    headers: {
                        "Content-Type": string;
                    };
                    method: string;
                    uploadId: string;
                    url: string;
                };
            };
            "POST /admin/menu-weeks": {
                corps: components["schemas"]["CreateMenuWeekDto"];
                reponse: {
                    createdAt: string;
                    id: string;
                    meals: {
                        meal: {
                            addedAllergens: string[];
                            allergens: string[];
                            allergensNone: boolean;
                            calories: number;
                            category: string;
                            chefProfileId: unknown;
                            conditionalAllergens: unknown[];
                            continent: string;
                            cookTime: number;
                            country: string;
                            createdAt: string;
                            createdByUserId: string;
                            customAllergens: unknown[];
                            customDiets: unknown[];
                            description: string;
                            dietaryTags: string[];
                            difficulty: string;
                            id: string;
                            imageUrl: unknown;
                            ingredients: {
                                aisle: string;
                                allergens: unknown[];
                                catalogIngredientId: string;
                                incomplete: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            }[];
                            isFeatured: boolean;
                            name: string;
                            offeredToChefProfileId: unknown;
                            portions: number;
                            prepTime: number;
                            publishedAt: string;
                            reheating: {
                                container: unknown;
                                minutes: number;
                                mode: string;
                                modes: string[];
                                note: unknown;
                                temperature: number;
                            };
                            status: string;
                            steps: {
                                durationMinutes: number;
                                order: number;
                                text: string;
                                type: string;
                            }[];
                            storage: {
                                container: unknown;
                                days: number;
                                freezable: boolean;
                                freezerMonths: unknown;
                                method: string;
                                thawing: unknown;
                            };
                            updatedAt: string;
                        };
                        mealId: string;
                        menuWeekId: string;
                    }[];
                    publishedAt: unknown;
                    updatedAt: string;
                    weekNumber: number;
                    year: number;
                };
            };
            "POST /admin/menus": {
                corps: components["schemas"]["CreateLabsFoodMenuDto"];
                reponse: {
                    createdAt: string;
                    createdByUserId: string;
                    dishes: {
                        addedAllergens: unknown[];
                        allergens: string[];
                        allergensNone: boolean;
                        allergenSources: {
                            celery: string[];
                        };
                        calories: number;
                        category: string;
                        conditionalAllergens: unknown[];
                        continent: string;
                        cookMinutes: number;
                        country: string;
                        createdAt: string;
                        customAllergens: string[];
                        customDiets: unknown[];
                        description: string;
                        diets: string[];
                        difficulty: string;
                        id: string;
                        imageUrl: unknown;
                        isFeatured: boolean;
                        lockVersion: number;
                        moderation: unknown;
                        name: string;
                        origin: string;
                        portions: number;
                        prepMinutes: number;
                        publishedAt: string;
                        recipe: {
                            ingredients: {
                                aisle: string;
                                allergens: unknown[];
                                catalogIngredientId: string;
                                fixedQuantity: boolean;
                                group: unknown;
                                hiddenFromClient: boolean;
                                incomplete: boolean;
                                link: unknown;
                                name: string;
                                optional: boolean;
                                precision: string;
                                preparation: unknown;
                                qty: number;
                                rawText: unknown;
                                toVerify: boolean;
                                unit: string;
                            }[];
                            reheating: {
                                container: unknown;
                                minutes: number;
                                mode: string;
                                modes: string[];
                                note: string;
                                temperature: number;
                            };
                            steps: {
                                durationMinutes: number;
                                order: number;
                                text: string;
                                type: string;
                            }[];
                            storage: {
                                container: string;
                                days: number;
                                freezable: boolean;
                                freezerMonths: number;
                                method: string;
                                thawing: string;
                            };
                        };
                        recipeComplete: boolean;
                        recipeVersion: number;
                        sourceChangedAt: unknown;
                        status: string;
                        updatedAt: string;
                    }[];
                    id: string;
                    imageUrl: unknown;
                    moderation: unknown;
                    offeredToChefProfileId: unknown;
                    period: string;
                    pitch: string;
                    publishedAt: string;
                    shoppingIncluded: boolean;
                    status: string;
                    title: string;
                    updatedAt: string;
                };
            };
            "POST /admin/menus/{id}/offer": {
                corps: components["schemas"]["OfferDto"];
                reponse: {
                    id: string;
                    kind: string;
                    offeredToChefProfileId: string;
                };
            };
            "POST /admin/menus/{id}/photo/confirm": {
                corps: components["schemas"]["PhotoConfirmDto"];
                reponse: {
                    createdAt: string;
                    createdByUserId: string;
                    dishes: {
                        addedAllergens: unknown[];
                        allergens: string[];
                        allergensNone: boolean;
                        allergenSources: {
                            celery: string[];
                        };
                        calories: number;
                        category: string;
                        conditionalAllergens: unknown[];
                        continent: string;
                        cookMinutes: number;
                        country: string;
                        createdAt: string;
                        customAllergens: string[];
                        customDiets: unknown[];
                        description: string;
                        diets: string[];
                        difficulty: string;
                        id: string;
                        imageUrl: unknown;
                        isFeatured: boolean;
                        lockVersion: number;
                        moderation: unknown;
                        name: string;
                        origin: string;
                        portions: number;
                        prepMinutes: number;
                        publishedAt: string;
                        recipe: {
                            ingredients: {
                                aisle: string;
                                allergens: unknown[];
                                catalogIngredientId: string;
                                fixedQuantity: boolean;
                                group: unknown;
                                hiddenFromClient: boolean;
                                incomplete: boolean;
                                link: unknown;
                                name: string;
                                optional: boolean;
                                precision: string;
                                preparation: unknown;
                                qty: number;
                                rawText: unknown;
                                toVerify: boolean;
                                unit: string;
                            }[];
                            reheating: {
                                container: unknown;
                                minutes: number;
                                mode: string;
                                modes: string[];
                                note: string;
                                temperature: number;
                            };
                            steps: {
                                durationMinutes: number;
                                order: number;
                                text: string;
                                type: string;
                            }[];
                            storage: {
                                container: string;
                                days: number;
                                freezable: boolean;
                                freezerMonths: number;
                                method: string;
                                thawing: string;
                            };
                        };
                        recipeComplete: boolean;
                        recipeVersion: number;
                        sourceChangedAt: unknown;
                        status: string;
                        updatedAt: string;
                    }[];
                    id: string;
                    imageUrl: unknown;
                    moderation: unknown;
                    offeredToChefProfileId: unknown;
                    period: string;
                    pitch: string;
                    publishedAt: string;
                    shoppingIncluded: boolean;
                    status: string;
                    title: string;
                    updatedAt: string;
                };
            };
            "POST /admin/menus/{id}/photo/upload-url": {
                corps: components["schemas"]["PhotoUploadDto"];
                reponse: {
                    expiresAt: string;
                    headers: {
                        "Content-Type": string;
                    };
                    method: string;
                    uploadId: string;
                    url: string;
                };
            };
            "POST /admin/menus/{id}/review": {
                corps: components["schemas"]["ReviewDto"];
                reponse: {
                    id: string;
                    reviewedAt: string;
                    type: string;
                };
            };
            "POST /admin/payment-incidents/{id}/fault": {
                corps: components["schemas"]["NameFaultDto"];
                reponse: {
                    amountCents: number;
                    amountHtCents: number;
                    amountVatCents: number;
                    booking: {
                        clientName: string;
                        id: string;
                        reference: string;
                    };
                    chef: {
                        id: string;
                        name: string;
                    };
                    chefShareCents: number;
                    createdAt: string;
                    creditNoteDue: boolean;
                    creditNoteNumber: unknown;
                    fault: unknown;
                    faultDue: boolean;
                    id: string;
                    invoiceNumber: string;
                    kind: string;
                    paymentMethod: string;
                    reason: unknown;
                    recoveryReference: unknown;
                    recoveryStatus: string;
                    status: string;
                    subject: string;
                    vatRateBps: number;
                };
            };
            "POST /admin/payment-invoices/backfill": {
                corps: components["schemas"]["BackfillPaymentInvoicesDto"];
                reponse: components["schemas"]["PaymentInvoiceBackfillResultDto"];
            };
            "POST /admin/payouts/chefs/{id}/mark-paid": {
                corps: components["schemas"]["MarkPayoutsPaidDto"];
            };
            "POST /admin/promo-codes": {
                corps: components["schemas"]["CreatePromoCodeDto"];
            };
            "POST /admin/quotes/{id}/offers": {
                corps: components["schemas"]["CreateQuoteOfferDto"];
                reponse: {
                    activeOffer: {
                        afterTaxCreditCents: number;
                        clientPriceCents: number;
                        commissionBps: number;
                        conditions: string;
                        createdAt: string;
                        decidedAt: unknown;
                        declineReason: unknown;
                        id: string;
                        netCents: number;
                        proposedDate: unknown;
                        proposedEndTime: unknown;
                        proposedStartTime: unknown;
                        proposedTimeSlot: unknown;
                        status: string;
                        validUntil: string;
                        viewedAt: unknown;
                    };
                    address: {
                        city: string;
                        line: string;
                        postalCode: string;
                    };
                    allergies: string[];
                    assignedChef: {
                        chefProfileId: string;
                        displayName: string;
                        userId: string;
                    };
                    assignedChefUserId: string;
                    booking: unknown;
                    brief: string;
                    budgetCents: number;
                    chef: {
                        avatarUrl: unknown;
                        chefProfileId: string;
                        city: string;
                        displayName: string;
                        userId: string;
                    };
                    chefDeclinedAt: unknown;
                    clientId: string;
                    createdAt: string;
                    cuisine: string;
                    desiredDate: string;
                    diet: string[];
                    endTime: string;
                    id: string;
                    mealsCount: number;
                    occasion: string;
                    offers: {
                        afterTaxCreditCents: number;
                        clientPriceCents: number;
                        commissionBps: number;
                        conditions: string;
                        createdAt: string;
                        decidedAt: unknown;
                        declineReason: unknown;
                        id: string;
                        netCents: number;
                        proposedDate: unknown;
                        proposedEndTime: unknown;
                        proposedStartTime: unknown;
                        proposedTimeSlot: unknown;
                        status: string;
                        validUntil: string;
                        viewedAt: unknown;
                    }[];
                    persons: number;
                    reference: string;
                    startTime: string;
                    status: string;
                    timeSlot: string;
                    title: string;
                    updatedAt: string;
                };
            };
            "POST /admin/recipe-imports": {
                corps: components["schemas"]["CreateImportDto"];
                reponse: {
                    drafts: unknown[];
                    id: string;
                    status: string;
                };
            };
            "POST /admin/recipe-imports/unlinked-names/create-with-ai": {
                corps: components["schemas"]["CreateNamesDto"];
                reponse: {
                    costMicroEur: number;
                    created: {
                        id: string;
                        name: string;
                    }[];
                    ignored: string[];
                    left: unknown[];
                    linked: number;
                };
            };
            "POST /admin/recipe-imports/unlinked-names/ignore": {
                corps: components["schemas"]["IgnoreNameDto"];
                reponse: {
                    ignored: number;
                };
            };
            "POST /admin/recipe-imports/upload-url": {
                corps: components["schemas"]["ImportUploadUrlDto"];
            };
            "POST /admin/service-offers": {
                corps: components["schemas"]["AdminCreateServiceOfferDto"];
                reponse: {
                    active: boolean;
                    currency: string;
                    description: unknown;
                    durationMinutes: number;
                    extraPersonCents: number;
                    extraPortionCents: number;
                    id: string;
                    includedPersons: number;
                    includedPortions: number;
                    mealsIncluded: number;
                    name: string;
                    priceCents: number;
                    shoppingFeeCents: number;
                    shoppingIncluded: boolean;
                    supplements: {
                        extraPersonCents: number;
                        extraPortionCents: number;
                        includedPersons: number;
                        includedPortions: number;
                    };
                };
            };
            "POST /admin/subscription-invoices/{id}/upload-url": {
                corps: components["schemas"]["SessionInvoiceUploadUrlDto"];
                reponse: {
                    expiresAt: string;
                    headers: {
                        "Content-Type": string;
                    };
                    method: string;
                    uploadId: string;
                    url: string;
                };
            };
            "POST /admin/urssaf-links/{id}/decision": {
                corps: components["schemas"]["DecideUrssafLinkDto"];
                reponse: {
                    chefName: string;
                    chefProfileId: string;
                    decidedAt: string;
                    id: string;
                    refusalReason: unknown;
                    requestedAt: string;
                    status: string;
                };
            };
            "POST /admin/urssaf-payments/{id}/outcome": {
                corps: components["schemas"]["SimulateUrssafOutcomeDto"];
                reponse: {
                    paymentId: string;
                    status: string;
                };
            };
            "POST /admin/urssaf-payments/{id}/reprise": {
                corps: components["schemas"]["UrssafRepriseDto"];
            };
            "POST /admin/urssaf-payments/{id}/transmitted": {
                corps: components["schemas"]["MarkUrssafTransmittedDto"];
                reponse: {
                    externalReference: string;
                    paymentId: string;
                    transmittedAt: string;
                };
            };
            "POST /admin/urssaf/clients/{userId}/ask": {
                reponse: {
                    emailed: boolean;
                    what: string;
                };
            };
            "POST /admin/urssaf/clients/{userId}/refresh": {
                reponse: {
                    state: string;
                };
            };
            "POST /admin/urssaf/clients/{userId}/register": {
                reponse: {
                    state: string;
                };
            };
            "POST /admin/urssaf/refresh": {
                reponse: {
                    links: {
                        active: number;
                        pending: number;
                    };
                    requests: {
                        in_progress: number;
                        transmitted: number;
                    };
                };
            };
            "POST /admin/users": {
                corps: components["schemas"]["PreRegisterClientDto"];
                reponse: components["schemas"]["ClientInvitationDto"];
            };
            "POST /admin/users/{id}/block": {
                corps: components["schemas"]["BlockAccountDto"];
                reponse: {
                    blockedAt: string;
                    upcomingBookings: number;
                };
            };
            "POST /admin/users/{id}/sign-in-link": {
                reponse: components["schemas"]["ClientInvitationDto"];
            };
            "POST /admin/users/{id}/unblock": {
                reponse: {
                    blockedAt: unknown;
                };
            };
            "POST /bookings/{id}/settle": {
                corps: components["schemas"]["SettleBookingDto"];
                reponse: {
                    debitedCents: number;
                    paymentId: string;
                    status: string;
                    transmittedAt: string;
                };
            };
            "POST /chef-missions/{id}/groceries/notice": {
                corps: components["schemas"]["GroceriesNoticeDto"];
            };
            "POST /chef-missions/{id}/groceries/receipts": {
                corps: components["schemas"]["SubmitReceiptsDto"];
            };
            "POST /chef-missions/{id}/groceries/receipts/upload-url": {
                corps: components["schemas"]["ReceiptUploadDto"];
            };
            "POST /chef-missions/{id}/groceries/validate": {
                corps: components["schemas"]["ValidateGroceriesDto"];
                reponse: {
                    groceries: {
                        amountCents: number;
                        validatedAt: string;
                    };
                    missionId: string;
                };
            };
            "POST /chef-missions/{id}/recipes/repin": {
                reponse: {
                    changesSinceSent: {
                        added: unknown[];
                        changed: {
                            after: {
                                aisle: string;
                                edited: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            };
                            before: {
                                aisle: string;
                                edited: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            };
                        }[];
                        removed: unknown[];
                    };
                    deadline: string;
                    finalReceivedAt: unknown;
                    generatedAt: string;
                    groups: {
                        aisle: string;
                        lines: {
                            alreadyHave: boolean;
                            chefReply: unknown;
                            comment: unknown;
                            edited: boolean;
                            haveQty: unknown;
                            name: string;
                            providedByChef: boolean;
                            qty: number;
                            toBuyQty: number;
                            unit: string;
                        }[];
                    }[];
                    marksUpdatedAt: string;
                    missionId: string;
                    pendingChanges: boolean;
                    persons: number;
                    sentAt: string;
                    shoppingByClient: boolean;
                    status: string;
                    version: number;
                };
            };
            "POST /chef-missions/{id}/shopping-list/finalize": {
                reponse: {
                    changesSinceSent: {
                        added: unknown[];
                        changed: {
                            after: {
                                aisle: string;
                                edited: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            };
                            before: {
                                aisle: string;
                                edited: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            };
                        }[];
                        removed: unknown[];
                    };
                    deadline: string;
                    finalReceivedAt: unknown;
                    generatedAt: string;
                    groups: {
                        aisle: string;
                        lines: {
                            alreadyHave: boolean;
                            chefReply: unknown;
                            comment: unknown;
                            edited: boolean;
                            haveQty: unknown;
                            name: string;
                            providedByChef: boolean;
                            qty: number;
                            toBuyQty: number;
                            unit: string;
                        }[];
                    }[];
                    marksUpdatedAt: string;
                    missionId: string;
                    pendingChanges: boolean;
                    persons: number;
                    sentAt: string;
                    shoppingByClient: boolean;
                    status: string;
                    version: number;
                };
            };
            "POST /chef-missions/{id}/shopping-list/reset": {
                reponse: {
                    changesSinceSent: {
                        added: unknown[];
                        changed: {
                            after: {
                                aisle: string;
                                edited: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            };
                            before: {
                                aisle: string;
                                edited: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            };
                        }[];
                        removed: unknown[];
                    };
                    deadline: string;
                    finalReceivedAt: unknown;
                    generatedAt: string;
                    groups: {
                        aisle: string;
                        lines: {
                            alreadyHave: boolean;
                            chefReply: unknown;
                            comment: unknown;
                            edited: boolean;
                            haveQty: unknown;
                            name: string;
                            providedByChef: boolean;
                            qty: number;
                            toBuyQty: number;
                            unit: string;
                        }[];
                    }[];
                    marksUpdatedAt: string;
                    missionId: string;
                    pendingChanges: boolean;
                    persons: number;
                    sentAt: string;
                    shoppingByClient: boolean;
                    status: string;
                    version: number;
                };
            };
            "POST /chef-missions/{id}/shopping-list/send": {
                reponse: {
                    changesSinceSent: {
                        added: unknown[];
                        changed: {
                            after: {
                                aisle: string;
                                edited: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            };
                            before: {
                                aisle: string;
                                edited: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            };
                        }[];
                        removed: unknown[];
                    };
                    deadline: string;
                    finalReceivedAt: unknown;
                    generatedAt: string;
                    groups: {
                        aisle: string;
                        lines: {
                            alreadyHave: boolean;
                            chefReply: unknown;
                            comment: unknown;
                            edited: boolean;
                            haveQty: unknown;
                            name: string;
                            providedByChef: boolean;
                            qty: number;
                            toBuyQty: number;
                            unit: string;
                        }[];
                    }[];
                    marksUpdatedAt: string;
                    missionId: string;
                    pendingChanges: boolean;
                    persons: number;
                    sentAt: string;
                    shoppingByClient: boolean;
                    status: string;
                    version: number;
                };
            };
            "PUT /admin/ai-budgets": {
                corps: components["schemas"]["AiBudgetsDto"];
            };
            "PUT /admin/ai-settings/recipe-import": {
                corps: components["schemas"]["RecipeImportDto"];
            };
            "PUT /admin/bookings/{id}/session-invoice": {
                corps: components["schemas"]["SaveSessionInvoiceDto"];
                reponse: {
                    amountTtcCents: number;
                    bookingId: string;
                    invoiceDate: string;
                    invoiceNumber: string;
                    replaced: boolean;
                    uploadedAt: string;
                };
            };
            "PUT /admin/chefs/{id}/own-clients/{clientId}": {
                reponse: {
                    clientId: string;
                    email: string;
                    fullName: string;
                    ownClient: boolean;
                    since: string;
                }[];
            };
            "PUT /admin/protection/attack-mode": {
                corps: components["schemas"]["SetAttackModeDto"];
                reponse: {
                    attackMode: {
                        active: boolean;
                        by: string;
                        since: string;
                        until: string;
                    };
                    blockedAccounts: number;
                    heldApplications: number;
                    lastHour: {
                        counts: {
                            applications: number;
                            contacts: number;
                            refused: number;
                            signUps: number;
                        };
                        thresholds: {
                            applications: number;
                            contacts: number;
                            refused: number;
                            signUps: number;
                        };
                    };
                };
            };
            "PUT /admin/settings/aisles": {
                corps: components["schemas"]["AislesDto"];
                reponse: {
                    aisles: {
                        code: string;
                        label: string;
                    }[];
                    updatedAt: string;
                };
            };
            "PUT /admin/settings/booking-series": {
                corps: components["schemas"]["BookingSeriesSettingsDto"];
                reponse: {
                    confirmDays: number;
                    enabled: boolean;
                    horizonWeeks: number;
                    releaseDays: number;
                    remindDays: number;
                    updatedAt: string;
                };
            };
            "PUT /admin/settings/booking-supplements": {
                corps: components["schemas"]["BookingSupplementsDto"];
                reponse: {
                    extraMealCents: number;
                    extraPersonCents: number;
                    includedPersons: number;
                    updatedAt: string;
                };
            };
            "PUT /admin/settings/cesu-fee": {
                corps: components["schemas"]["CesuFeeDto"];
                reponse: {
                    byTier: {
                        tier_2: number;
                    };
                    defaultBps: number;
                    updatedAt: string;
                };
            };
            "PUT /admin/settings/chef-tier-grid": {
                corps: components["schemas"]["ChefTierGridDto"];
                reponse: {
                    active: boolean;
                    chefCounts: {
                        tier_1: number;
                        tier_2: number;
                        tier_3: number;
                        tier_4: number;
                    };
                    labels: {
                        tier_1: string;
                        tier_2: string;
                        tier_3: string;
                        tier_4: string;
                    };
                    platformCommissionBps: number;
                    subscriptionVatRateBps: number;
                    tiers: {
                        tier_1: {
                            committedMonthlyTtcCents: number;
                            monthlyTtcCents: number;
                            ownClientCommissionBps: number;
                            showcaseCommissionBps: number;
                        };
                        tier_2: {
                            committedMonthlyTtcCents: number;
                            monthlyTtcCents: number;
                            ownClientCommissionBps: number;
                            showcaseCommissionBps: number;
                        };
                        tier_3: {
                            committedMonthlyTtcCents: number;
                            monthlyTtcCents: number;
                            ownClientCommissionBps: number;
                            showcaseCommissionBps: number;
                        };
                    };
                    updatedAt: unknown;
                    welcome: {
                        commissionBps: number;
                        days: number;
                    };
                };
            };
            "PUT /admin/settings/chef-tiers": {
                corps: components["schemas"]["ChefTiersDto"];
                reponse: {
                    labels: {
                        tier_1: string;
                        tier_2: string;
                        tier_3: string;
                        tier_4: string;
                    };
                    updatedAt: string;
                };
            };
            "PUT /admin/settings/codes-online": {
                corps: components["schemas"]["CodesOnlineDto"];
                reponse: components["schemas"]["CodesOnlineDto"];
            };
            "PUT /admin/settings/fridge-alert": {
                corps: components["schemas"]["FridgeAlertDto"];
                reponse: {
                    days: number;
                    updatedAt: string;
                };
            };
            "PUT /admin/settings/groceries": {
                corps: components["schemas"]["GroceriesDto"];
                reponse: {
                    budgetMaxCents: number;
                    recommendedShoppingFeeMinCents: number;
                    updatedAt: string;
                };
            };
            "PUT /admin/settings/recipe-profiles": {
                corps: components["schemas"]["RecipeProfilesDto"];
                reponse: {
                    profiles: {
                        code: string;
                        label: string;
                    }[];
                    updatedAt: string;
                };
            };
            "PUT /admin/settings/referral-rates": {
                corps: components["schemas"]["ReferralRatesDto"];
            };
            "PUT /admin/settings/reheat-modes": {
                corps: components["schemas"]["ReheatModesDto"];
                reponse: {
                    modes: {
                        code: string;
                        label: string;
                    }[];
                    updatedAt: string;
                };
            };
            "PUT /admin/subscription-invoices/{id}": {
                corps: components["schemas"]["SaveSessionInvoiceDto"];
                reponse: {
                    id: string;
                    invoiceDate: string;
                    invoiceNumber: string;
                    replaced: boolean;
                };
            };
            "PUT /admin/urssaf/clients/{userId}/dossier": {
                corps: components["schemas"]["CorrectUrssafDossierDto"];
                reponse: {
                    fields: string[];
                    formOnly: boolean;
                };
            };
            "PUT /chef-missions/{id}/dishes/{dishId}/eat-before": {
                corps: components["schemas"]["PutEatBeforeDto"];
            };
            "PUT /chef-missions/{id}/dishes/{dishId}/notes": {
                corps: components["schemas"]["PutDishNotesDto"];
                reponse: {
                    reheatingNote: string;
                    storageNote: string;
                };
            };
            "PUT /chef-missions/{id}/shopping-list": {
                corps: components["schemas"]["PutShoppingListDto"];
                reponse: {
                    changesSinceSent: {
                        added: unknown[];
                        changed: {
                            after: {
                                aisle: string;
                                edited: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            };
                            before: {
                                aisle: string;
                                edited: boolean;
                                name: string;
                                qty: number;
                                unit: string;
                            };
                        }[];
                        removed: unknown[];
                    };
                    deadline: string;
                    finalReceivedAt: unknown;
                    generatedAt: string;
                    groups: {
                        aisle: string;
                        lines: {
                            alreadyHave: boolean;
                            chefReply: unknown;
                            comment: unknown;
                            edited: boolean;
                            haveQty: unknown;
                            name: string;
                            providedByChef: boolean;
                            qty: number;
                            toBuyQty: number;
                            unit: string;
                        }[];
                    }[];
                    marksUpdatedAt: string;
                    missionId: string;
                    pendingChanges: boolean;
                    persons: number;
                    sentAt: string;
                    shoppingByClient: boolean;
                    status: string;
                    version: number;
                };
            };
        };
        RunDueInvoicesDto: {
            periodEnd?: string;
            periodStart?: string;
        };
        RunDueInvoicesResultDto: {
            debitsStarted: number;
            invoiceNumbers: string[];
            invoicesIssued: number;
            skippedBecauseLocked: boolean;
        };
        SapProfileDto: {
            acceptsCesu: boolean;
            /** Format: uuid */
            chefProfileId: string;
            cooperativeMembershipProof?: unknown;
            cooperativeName?: unknown;
            /** @enum {string} */
            declarationType: "type_a_nova" | "type_b_cooperative";
            /** Format: uuid */
            id: string;
            novaCode?: unknown;
            /** @enum {string} */
            urssafTiersPrestationStatus: "not_started" | "pending" | "active";
        };
        SaveSessionInvoiceDto: {
            invoiceDate: string;
            invoiceNumber: string;
            uploadId: string;
        };
        SendMessageDto: {
            attachments?: components["schemas"]["AttachmentRefDto"][];
            body?: string;
            clientMessageId?: string;
        };
        SessionInvoiceUploadUrlDto: {
            contentType: string;
            sizeBytes: number;
        };
        SetAttackModeDto: {
            active: boolean;
        };
        SettleBookingDto: {
            /** @enum {string} */
            method: "urssaf";
        };
        ShoppingLineDto: {
            aisle: string;
            name: string;
            providedByChef?: boolean;
            qty: number;
            unit: string;
        };
        ShoppingReplyDto: {
            name: string;
            reply: unknown;
            unit: string;
        };
        SimulateUrssafOutcomeDto: {
            externalReference?: string;
            /** @enum {string} */
            outcome: "paid" | "refused";
            reason?: string;
        };
        StepDto: {
            durationMinutes?: unknown;
            order?: number;
            text: string;
            /** @enum {string|null} */
            type?: "preparation" | "cuisson" | "refroidissement" | "mise_en_boite" | null;
        };
        StorageDto: {
            container?: string;
            days: number;
            freezable?: boolean;
            freezerMonths?: unknown;
            method: string;
            thawing?: unknown;
        };
        SubmitReceiptsDto: {
            instantPayout?: boolean;
            lines: components["schemas"]["ReceiptLineDto"][];
            receipts: components["schemas"]["DepositedReceiptDto"][];
        };
        TierPriceDto: {
            committedMonthlyTtcCents: number;
            monthlyTtcCents: number;
            ownClientCommissionBps: number;
            showcaseCommissionBps: number;
        };
        UpdateAdminClientDto: {
            addressCity?: string;
            addressPostalCode?: string;
            addressStreet?: string;
            dietaryPreferences?: string[];
            dislikes?: string[];
            favorites?: string[];
            householdAdults?: number;
            householdKids?: number;
            kitchenNotes?: string;
            spiceLevel?: number;
            /** @enum {string} */
            status?: "prospect" | "active" | "vip" | "inactive";
        };
        UpdateCatalogIngredientDto: {
            aisle?: string;
            aliases?: string[];
            allergens?: ("gluten" | "crustaceans" | "eggs" | "fish" | "peanuts" | "soy" | "milk" | "nuts" | "celery" | "mustard" | "sesame" | "sulphites" | "lupin" | "molluscs")[];
            allergensNone?: boolean;
            diets?: ("vegetarian" | "vegan" | "no-pork" | "pescetarian" | "gluten-free" | "lactose-free")[];
            isBasic?: boolean;
            name?: string;
            seasonMonths?: number[];
            /** @enum {string} */
            status?: "active" | "inactive";
        };
        UpdateChefTierDto: {
            /** @enum {string} */
            plan?: "committed" | "monthly";
            /** @enum {string} */
            tier: "tier_1" | "tier_2" | "tier_3" | "tier_4";
        };
        UpdateChefVerificationDto: {
            isActive?: boolean;
            isVerified?: boolean;
        };
        UpdateChefZonesDto: {
            interventionZones: components["schemas"]["InterventionZoneDto"][];
        };
        UpdateCommissionDto: {
            commissionBps: number;
        };
        UpdateContactMessageDto: {
            /** @enum {string} */
            status: "new" | "read" | "archived";
        };
        UpdateLabsFoodMenuDto: {
            dishIds?: string[];
            /** @enum {string} */
            period?: "week" | "month";
            pitch?: unknown;
            shoppingIncluded?: boolean;
            /** @enum {string} */
            status?: "draft" | "published" | "archived";
            title?: string;
        };
        UpdateMealDto: {
            addedAllergens?: ("gluten" | "crustaceans" | "eggs" | "fish" | "peanuts" | "soy" | "milk" | "nuts" | "celery" | "mustard" | "sesame" | "sulphites" | "lupin" | "molluscs")[];
            calories?: unknown;
            /** @enum {string} */
            category?: "main" | "starter" | "soup" | "side" | "dessert" | "breakfast" | "sauce";
            /** @enum {string} */
            continent?: "africa" | "americas" | "asia" | "europe" | "middle_east";
            cookTime?: unknown;
            country?: unknown;
            customAllergens?: string[];
            customDiets?: string[];
            declaredDiets?: ("halal" | "kosher")[];
            description?: string;
            dietaryTags?: ("vegetarian" | "vegan" | "halal" | "gluten-free" | "lactose-free" | "nut-free")[];
            /** @enum {string} */
            difficulty?: "easy" | "medium" | "hard";
            equipment?: string[];
            imageUrl?: string;
            ingredients?: components["schemas"]["IngredientDto"][];
            isFeatured?: boolean;
            lockVersion?: number;
            name?: string;
            portions?: number;
            prepTime?: number;
            profiles?: string[];
            reheating?: components["schemas"]["ReheatingDto"] | null;
            seasonsOverride?: number[];
            /** @enum {string} */
            status?: "draft" | "published" | "archived";
            steps?: components["schemas"]["StepDto"][];
            storage?: components["schemas"]["StorageDto"] | null;
        };
        UpdateMenuWeekDto: {
            mealIds?: string[];
            weekNumber?: number;
            year?: number;
        };
        UpdatePaymentIncidentDto: {
            creditNoteNumber?: string;
            recoveryReference?: string;
        };
        UpdatePromoCodeDto: {
            /** @enum {string} */
            audience?: "new_clients" | "all_clients" | "new_chefs";
            /** Format: uuid */
            chefProfileId?: string | null;
            city?: string | null;
            code?: string;
            /** Format: date */
            endsOn?: string;
            maxPerPerson?: number | null;
            maxUses?: number;
            minOrderCents?: number | null;
            /** Format: date */
            startsOn?: string;
            value?: number;
        };
        UpdateQuoteAdminDto: {
            assignedChefUserId?: unknown;
            brief?: string;
            cuisine?: string;
            diet?: string[];
            mealsCount?: number;
            persons?: number;
            /** @enum {string} */
            status?: "submitted" | "in_review" | "closed";
            title?: string;
        };
        UpdateSapExternalStatusDto: {
            /** @enum {string} */
            urssafTiersPrestationStatus?: "not_started" | "pending" | "active";
        };
        UpdateServiceOfferDto: {
            active?: boolean;
            description?: unknown;
            durationMinutes?: number;
            extraPersonCents?: unknown;
            extraPortionCents?: unknown;
            includedPersons?: unknown;
            includedPortions?: unknown;
            mealsIncluded?: number;
            name?: string;
            priceCents?: number;
            shoppingFeeCents?: number;
            shoppingIncluded?: boolean;
        };
        UrssafDossierAddressDto: {
            city: string;
            countryCode: string;
            line1: string;
            line2?: unknown;
            postalCode: string;
        };
        UrssafRepriseDto: {
            reason: string;
        };
        ValidateGroceriesDto: {
            amountCents?: unknown;
        };
        WaiveCancellationChargeDto: {
            reason: string;
        };
        WelcomeDto: {
            commissionBps: number;
            days: number;
        };
        WorkAuthorizationDto: {
            details?: unknown;
            /** @enum {string} */
            status: "eu-citizen" | "residence-permit" | "renewal-pending" | "other";
        };
    };
}

export type Schemas = components["schemas"];

/** Ce qu'on envoie : `Corps<"PATCH /admin/quotes/{id}">`. */
export type Corps<R extends keyof Schemas["Routes"]> = Schemas["Routes"][R] extends { corps: infer C }
  ? C
  : never;

/** Ce qu'on reçoit : `Reponse<"GET /admin/chefs/{id}">`. */
export type Reponse<R extends keyof Schemas["Routes"]> = Schemas["Routes"][R] extends { reponse: infer C }
  ? C
  : never;
