# Comptes freelance : mise en service de l’étape 1

1. Dans le [SQL Editor du projet INOV](https://supabase.com/dashboard/project/enwbfsbcxoqqnbkrngyb/sql/new), exécuter une seule fois [`20261212110000_freelance_accounts.sql`](migrations/20261212110000_freelance_accounts.sql). Cette migration est indépendante de celle des étudiants et ne modifie pas le KV du parrainage.
2. Déployer la fonction existante `make-server-df4bb120` et publier le frontend correspondant. Le workflow GitHub de déploiement des fonctions existe déjà ; il ne lance pas la migration.
3. Dans **Admin → Collaborateurs → Comptes freelance**, ouvrir **Conditions et taux par défaut**. Publier le texte de collaboration validé avec un identifiant de version unique. Chaque version publiée est immuable. **Sans conditions publiées, le formulaire de missions ne peut pas être soumis.** Le taux global est facultatif et aucun pourcentage n’est préconfiguré.
4. Depuis un compte de test avec e-mail confirmé, déposer une candidature sur `/collaborateur`, dans **Travailler sur des missions INOV**, puis vérifier son statut dans `/compte`. La fiche promotionnelle et les profils de la galerie existante ne sont pas rattachés automatiquement.
5. Avec un compte admin sur la liste existante, connecté avec la double authentification, ouvrir le dossier, prendre une décision et vérifier le statut et l’e-mail. Le service réutilise les secrets Supabase `GMAIL_USER` et `GMAIL_APP_PASSWORD`. En cas d’échec, la décision reste enregistrée ; corriger la configuration, puis relancer l’e-mail depuis l’historique.

Les candidatures et les notes sont privées. Un compte ordinaire ne peut lire que le statut de son propre dossier, sans accéder aux autres dossiers ni aux taux. Il n’y a pas encore de missions, d’assignations ni de paiements. Les taux saisis ici seront utilisés à une étape ultérieure.

Le [test SQL](tests/freelance_accounts.sql) s’exécute sur une base de test après la migration et annule ses écritures en fin de vérification.
