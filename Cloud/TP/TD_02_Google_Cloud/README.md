# TD 2 LUCC01 sur Google Cloud

Le TD demande de réussir en autonomie quatre labs du cours *Elastic Google Cloud Infrastructure: Scaling and Automation*. Ils couvrent trois opérations sur une infrastructure distribuée : relier des réseaux, répartir la charge entre des VM et reproduire un déploiement. [Énoncé d’Olivier Grunder](lucc01-td02.pdf)

## Accès et temps à prévoir

Selon l’énoncé, se connecter avec le compte UTBM, régler la langue sur l’anglais dans **General account settings**, puis ouvrir le cours dans le parcours indiqué. Le lien du parcours redirige vers l’accueil sans connexion. La page publique du cours permet de retrouver son intitulé exact. [Parcours indiqué](https://www.skills.google/paths/499) · [Cours Google Skills](https://www.skills.google/course_templates/178)

Les durées ci-dessous totalisent **6 h 20** d’après l’énoncé, hors vidéos et nouvelles tentatives. L’énoncé indique **trois tentatives maximum par lab** et invite à contacter l’assistance Google Skills Boost pour en demander d’autres si nécessaire. Vérifier le temps affiché sur la page du lab avant de lancer le chronomètre. L’énoncé ne précise ni date limite ni format de remise.

| Lab | Durée annoncée | Résultat à vérifier |
| --- | ---: | --- |
| Configure Google Cloud HA VPN | 1 h 15 | Les deux VM communiquent entre leurs VPC via les tunnels et les routes dynamiques. |
| Configure an Application Load Balancer with Autoscaling | 3 h 20 | Le service HTTP répond en IPv4 et IPv6. Le test de charge permet d’observer l’évolution de la taille des groupes d’instances. |
| Configure an Internal Network Load Balancer | 45 min | Un client interne atteint le service via l’adresse privée de l’équilibreur, qui dirige le trafic vers les instances saines. |
| Automating the Deployment of Infrastructure Using Terraform | 1 h | Le VPC en mode automatique, la règle de pare-feu et les VM créées par le module sont visibles dans le projet du lab. |

## Ce qu’il faut comprendre et vérifier

### 1. Haute disponibilité et routage dynamique

Les passerelles HA VPN relient les deux VPC par des tunnels chiffrés. Cloud Router utilise BGP pour échanger les routes vers leurs sous-réseaux. En mode global, les routes dynamiques apprises peuvent être utilisées dans toutes les régions du VPC. Vérifier l’état des tunnels, les sessions BGP et les routes apprises, puis tester la communication entre les IP privées des deux VM. [Routage des tunnels VPN](https://docs.cloud.google.com/network-connectivity/docs/vpn/concepts/choosing-networks-routing)

### 2. Répartition HTTP et autoscaling

Dans ce lab, l’image personnalisée contient le serveur web. Le modèle d’instance référence cette image et sert à créer les VM des deux groupes d’instances gérés (MIG). L’équilibreur de couche 7 distribue les requêtes HTTP aux backends sains. L’autoscaler ajuste la taille des groupes selon la politique configurée. Pour interpréter le test de charge, relever la taille des groupes avant et pendant le test, une fois que l’autoscaler a eu le temps de réagir. Si les backends restent déclarés non sains, vérifier le service web, le port et la règle qui autorise les sondes. [Application Load Balancer](https://docs.cloud.google.com/load-balancing/docs/application-load-balancer) · [Autoscaling des groupes d’instances](https://docs.cloud.google.com/compute/docs/autoscaler)

### 3. Répartition du trafic interne

Ce lab réutilise les sondes, Cloud NAT et les groupes gérés, avec deux modèles d’instance. La répartition se fait en couche 4. Tester l’adresse privée de l’équilibreur depuis une VM du réseau autorisé et vérifier la santé des backends. Le pare-feu doit laisser passer le trafic des clients internes et celui des sondes. Dans les deux labs de répartition, Public NAT fournit l’accès sortant à Internet aux VM sans IPv4 externe. Le trafic client entre par l’équilibreur. [Internal passthrough Network Load Balancer](https://docs.cloud.google.com/load-balancing/docs/internal) · [Cloud NAT](https://docs.cloud.google.com/nat/docs/overview)

### 4. Déploiement déclaratif avec Terraform

La configuration décrit les ressources attendues et appelle un module réutilisable pour les VM. `terraform init` initialise la configuration, `terraform plan` montre les changements prévus et `terraform apply` les exécute. Comparer les ressources réellement créées à celles du plan, en particulier le réseau auquel les VM sont rattachées. [Modules Terraform](https://developer.hashicorp.com/terraform/language/modules/configuration) · [terraform plan](https://developer.hashicorp.com/terraform/cli/commands/plan)
