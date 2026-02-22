

function genererTableau() {
  var matrixSize = parseInt(document.getElementById("matrixSize").value);
  if(matrixSize < 2){
    alert("Veuillez entrer un nombre plus que 1");
  }
  var tableauHTML = "<table id='myTable'>";
  tableauHTML += "<tr><th></th>"; // Ajout d'une cellule vide pour l'en-tête de ligne
  for (var i = 0; i < matrixSize; i++) {
    tableauHTML += "<th>" + String.fromCharCode(65 + i) + "</th>"; // Ajout des titres ABCD
  }
  tableauHTML += "</tr>";
  for (var i = 0; i < matrixSize; i++) {
    tableauHTML += "<tr>";
    tableauHTML += "<th>" + String.fromCharCode(65 + i) + "</th>"; // Ajout des titres ABCD pour chaque ligne
    for (var j = 0; j < matrixSize; j++) {
      var distance = (i === j) ? "0" : "";
      var cellClass = (i === j) ? "diagonalCell" : ""; // Set class for diagonal cell
      tableauHTML += "<td class='" + cellClass + "'><input type='number' required value=" + distance + " ></td>";
    }
    tableauHTML += "</tr>";
  }
  tableauHTML += "</table>";
  document.getElementById("tableauContainer").innerHTML = tableauHTML;
   var diagonalCells = document.getElementsByClassName("diagonalCell");
  for (var i = 0; i < diagonalCells.length; i++) {
    diagonalCells[i].style.backgroundColor = "black";
    diagonalCells[i].style.width = 50;
    diagonalCells[i].childNodes[0].style.display = "none";
  }
}

 function obtenirTableau() {
   var table = document.getElementById("myTable");
   var matrix = [];
   var titres = [];
    // Récupérer les titres des colonnes
   var entete = table.rows[0];
   for (var j = 1; j < entete.cells.length; j++) {
     var titre = entete.cells[j].textContent;
     titres.push(titre);
   }
    for (var i = 1; i < table.rows.length; i++) {
     var row = table.rows[i];
     var rowValues = [];
      // Récupérer les valeurs des cellules
     for (var j = 1; j < row.cells.length; j++) {
       var inputValue = parseInt(row.cells[j].querySelector('input').value);
       rowValues.push(inputValue);
     }
      // Ajouter les valeurs et leurs titres respectifs au tableau
     var rowData = {
       titre: titres[i-1],
       valeurs: rowValues
     };
     matrix.push(rowData);
   }
    console.log(matrix);
   return matrix;
 }

 function voyageurDeCommerce(matrice, villeActuelle, villesRestantes, distanceParcourue, cheminActuel, meilleurChemin, meilleureDistance, titres) {
   if (villesRestantes.length === 0) {
     distanceParcourue += matrice[villeActuelle][0];
     if (distanceParcourue < meilleureDistance) {
       meilleurChemin = cheminActuel.slice();
       meilleureDistance = distanceParcourue;
     }
     return { meilleurChemin, meilleureDistance };
   }
    for (let i = 0; i < villesRestantes.length; i++) {
     const villeSuivante = villesRestantes[i];
     const distance = matrice[villeActuelle][villeSuivante];
     const nouveauChemin = [...cheminActuel, villeSuivante];
     const nouvellesVillesRestantes = [...villesRestantes];
     nouvellesVillesRestantes.splice(i, 1);
      const resultat = voyageurDeCommerce(matrice, villeSuivante, nouvellesVillesRestantes, distanceParcourue + distance, nouveauChemin, meilleurChemin, meilleureDistance, titres);
     meilleurChemin = resultat.meilleurChemin;
     meilleureDistance = resultat.meilleureDistance;
      document.getElementById("meilleurChemin").innerHTML = formatChemin(meilleurChemin, titres);
     document.getElementById("meilleurDistance").innerHTML = meilleureDistance;
   }
    return { meilleurChemin, meilleureDistance };
 }
  function formatChemin(chemin, titres) {
   const formattedChemin = chemin.map(ville => titres[ville]).join(" -> ");
   return formattedChemin;
   
 }


 function calcul(){
   var matriceObj = obtenirTableau();
   var nbVilles = matriceObj.length;
   var villeDepart = 0;
   var villesRestantes = [];
   for (var i = 1; i < nbVilles; i++) {
     villesRestantes.push(i);
   }
   var cheminActuel = [villeDepart];
   var meilleurChemin = [];
   var meilleureDistance = Infinity;
    // Transformer la matrice en une matrice 2D et extraire les titres
   var matrice = matriceObj.map(row => row.valeurs);
   var titres = matriceObj.map(row => row.titre);
    var resultatFinal = voyageurDeCommerce(matrice, villeDepart, villesRestantes, 0, cheminActuel, meilleurChemin, meilleureDistance, titres);
   meilleurChemin = resultatFinal.meilleurChemin;
   meilleureDistance = resultatFinal.meilleureDistance;
    // Générer le diagramme avec les titres des villes
    genererDiagrammeGoJS(meilleurChemin, titres, matrice);
 }

 function genererDiagrammeGoJS(meilleurChemin, titres, matrice) {
  const $ = go.GraphObject.make;
  let myDiagram = go.Diagram.fromDiv("myDiagramDiv");
  if (!myDiagram) {
    myDiagram = $(go.Diagram, "myDiagramDiv", {
      initialAutoScale: go.Diagram.Uniform,
      contentAlignment: go.Spot.Center,
      layout: $(go.ForceDirectedLayout, { defaultSpringLength: 30, defaultElectricalCharge: 100 }),
      "undoManager.isEnabled": true
    });
  } else {
    myDiagram.model = new go.GraphLinksModel();
  }
  myDiagram.nodeTemplate = $(go.Node, "Auto",
    $(go.Shape, "Circle", { fill: "lightblue" }),
    $(go.TextBlock, { margin: 10 }, new go.Binding("text", "text"))
  );
  myDiagram.linkTemplate = $(go.Link,
    $(go.Shape, {
      stroke: "gray",
      strokeWidth: 1,
    }, new go.Binding("stroke", "color")),
    $(go.Shape, { toArrow: "Standard", stroke: "gray" }),
    $(go.TextBlock, { margin: 20 }, new go.Binding("text", "distance"))
  );
  for (var i = 0; i < meilleurChemin.length; i++) {
    var ville = meilleurChemin[i];
    myDiagram.model.addNodeData({ key: ville.toString(), text: titres[ville] });
  }
  for (var i = 0; i < meilleurChemin.length - 1; i++) {
    var villeDepart = meilleurChemin[i];
    var villeArrivee = meilleurChemin[i + 1];
    var distance = matrice[villeDepart][villeArrivee]; // Récupérer la distance entre les deux villes
    myDiagram.model.addLinkData({ from: villeDepart.toString(), to: villeArrivee.toString(), distance: distance, color: "purple" });
  }
  // Ajouter un lien du dernier noeud vers le premier noeud pour revenir au point de départ
  var villeDepart = meilleurChemin[meilleurChemin.length - 1];
  var villeArrivee = meilleurChemin[0];
  var distance = matrice[villeDepart][villeArrivee];
  myDiagram.model.addLinkData({ from: villeDepart.toString(), to: villeArrivee.toString(), distance: distance, color: "green" });
 
   return myDiagram;
}