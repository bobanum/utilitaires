Crée un script qui extrait les informations des étudiants à partir du texte fourni.
un formulaire avec un textarea où l'utilisateur peut coller le texte.
Le script doit extraire le matricule, le nom et le prénom de chaque étudiant et les afficher dans deux formats différents :
1. Un tableau JSON.
2. Un tableau formaté avec des tabulations.
Des boutons copier pour chaque format doivent être inclus pour permettre à l'utilisateur de copier facilement les résultats.

------------------------------------------------------------
Exemple d'entrée :
------------------------------------------------------------
Logo Omnivox
Logo OmnivoxLéa
Martin Boudreau
Cégep de Saint-Jérôme
Bulle de conversation
Commentaires
Symbole éteindre
Quitter

    Martin Boudreau

    												
    													
    													
    													
    													
    												
    											
    Accueil Léa
    Ma page d'accueil
    Commentaires
    Quitter


							
								
								
								
							
						
Léa
Mio
	Mes classes	
582-6B0-JR
STAGE
groupe 00101
Hiver 2026
Hiver 2026
	Choisir classe   
Choisir classe   
Sommaire
Absences et retards
Calendrier
Communiqués
Documents / vidéos distribués
Données - Importer / Partager
Forum de classe
Liste des étudiants
Notes d'évaluation
Périodes libres communes
Travaux - Énoncés et remise
	Mes services		
Forums par équipe
Informations sur vous
Sites Web recommandés








	Version imprimable   
	 
Liste des étudiants
582-6B0-JR Stage classe 00101
6208627, 582.A1
Allaire, Delphine
	
1782870, 582.A1
Bélanger, Cynthia
	
2033960, 582.A1
Bérubé, Thomas
	
2245226, 582.A1
Boudreault, Xavier
	
1951472, 582.A1
Boyer, Amélie
1757610, 582.A1
Brunet-Bellemare, Chloé
	
2377127, 582.A1
Cedillos Sanchez, Gabriela Angelina
	
2236038, 582.A1
Cocozza, Zoé
	
1559533, 582.A1
Dasilva-Almeida, Katia
	
0566134, 582.A1
Elemond-Beaudin, Gabrielle
(SA)
2387836, 582.A1
Guindon, Mattias
	
1755501, 582.A1
Isabel, Dany
	
6240062, 582.A1
Jacob, Elliott
	
2011481, 582.A1
Joly, Camélia
	
2128421, 582.A1
Kadirzada, Jasmine
2269256, 582.A1
Lachance, Antoine
	
2113638, 582.A1
Laferrière, Mikael G.
	
2370523, 582.A1
Lauzon, Clément
	
1751307, 582.A1
Ménard, Alexandre
	
2341887, 582.A1
Mignault, Amélie
1524528, 582.A1
Rabaraona-Lincourt, Tommy
	
2051664, 582.A1
Séguin, Samuel
	
1950049, 582.A1
Villeneuve, Jessie
	
2272095, 582.A1
Whissell, Hans
	
2392838, 582.A1
Yoboue, Kate Eliora
25 étudiants, généré le 19 janvier 2026, 13:19:49	
Liste générée par
Omnivox












------------------------------------------------------------
Exemple de sortie 1 : 
------------------------------------------------------------
[
    {
        "matricule": "6208627",
        "nom": "Allaire",
        "prenom": "Delphine"
    },
    {
        "matricule": "1782870",
        "nom": "Bélanger",
        "prenom": "Cynthia"
    },
    {
        "matricule": "2033960",
        "nom": "Bérubé",
        "prenom": "Thomas"
    }
]

------------------------------------------------------------
Exemple de sortie 2 :
------------------------------------------------------------
Matricule	Nom	Prénom
6208627	Allaire	Delphine
1782870	Bélanger	Cynthia
2033960	Bérubé	Thomas