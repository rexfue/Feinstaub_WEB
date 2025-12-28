const express = require('express');
const app = express();
//var assert = require('assert');
const bodyParser = require("body-parser");
const MongoClient = require('mongodb').MongoClient;
const os = require('os');
const moment = require('moment');

// Consts

const debug = (process.env.DEBUG=="true");

const PORT = process.env.SERVERPORT || 3008;											// Port for server

const MONGOHOST = process.env.MONGOHOST || 'localhost';
const MONGOPORT = process.env.MONGOPORT || 27017;
const MONGOAUTH = (process.env.MONGOAUTH=="true");
const MONGOUSRP = process.env.MONGOUSRP || "";
const MONGOBASE = process.env.MONGOBASE || 'Feinstaubi_A';

const MONGO_URL = MONGOAUTH ? 'mongodb://'+MONGOUSRP+'@' + MONGOHOST + ':' + MONGOPORT + '/?authSource=admin' :  'mongodb://'+MONGOHOST+':'+MONGOPORT;	// URL to mongo database

console.log(os.hostname());
if (debug) {
    console.log(`MongoURL = "${MONGO_URL}" and Database = ${MONGOBASE}`);
}

app.set('views','./views');
app.set('view engine','pug');

app.use(express.static("public"));
app.use(express.static("node_modules/bootstrap/dist"));
app.use(express.static("node_modules/jquery/dist"));
app.use(express.static("node_modules/moment/min"));

async function checkHost(req, res, next) {
    if (
        (req.headers.host == 'feinstaub.rexfue.de') ||
        (req.headers.host == 'feinstaub.citysensor.de') ||
        (req.headers.host == 'test2.citysensor.de') ||
        (req.headers.host == 'localhost:'+PORT) ||
        (req.headers.host == 'play.rexfue.de:'+PORT) ||
        (req.headers.host == 'nuccy:'+PORT) ||
        (req.headers.host == '213.136.85.253:'+PORT) ||
        (req.headers.host == 'h2953026.stratoserver.net:8081') ||
        (req.headers.host == 'macbig:'+PORT)                 //Port is important if the url has it
    ) {
        req.url = '/fs' + req.url;
    }

//    console.log("Path:",req.path);
    if(req.path.startsWith('/TEST')) {
        req.url = '/TEST' + req.url;
    }

    let uri = req.url.substr(3);
    let city = "unknown";
    let dbs = app.get('dbase');
    if (!isNaN(uri.substring(1) - parseInt(uri.substring(1))))
    {
//        city = await apidatas.api.getCity(dbs, parseInt(uri.substring(1)));
    }

    if(
        (!isNaN(uri.substring(1) - parseInt(uri.substring(1)))) ||
        (uri.substring(1,4)=='api') ||
        ((uri.substring(1,4) == 'map') && (uri.substring(4,5) != 'd'))
    ) {
        console.log(moment().format(),"  ", uri, "  ", city);
        let nbr =  uri.substring(1);
        if (uri.substring(1,4) == 'map') {
            nbr = uri.substring(9)+'_m';
        }
//        await apidatas.api.putTheCalls(dbs,{'datetime': moment().toDate(), 'sid': nbr});
    }
    if (req.url.substring(4,5) == 'i') {
        req.url = '/fs/' + req.url.substring(5);
    }
    next();
}

// Root redirect - MUSS VOR checkHost stehen!
app.get('/', function(req, res) {
    res.redirect('/fs/');
});

app.get('*', checkHost);
app.post('*', checkHost);

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

//app.post('/sensors', function(res,req,next){
//    var body = res.body;
//    var espid = res.headers['x-sensor'];
//
//    console.log(espid,body);
//
//})


app.get('/fs/fsdata/help', function(req, res, next) {
	  res.sendFile(__dirname+'/public/help.html');
	});

app.get('/fs/fsdata/setting', function(req, res, next) {
    res.sendFile(__dirname+'/public/settings.html');
});

app.get('/fs/fsdata/statistik', function(req, res, next) {
    res.sendFile(__dirname+'/public/statistik.html');
});

app.get('/fs/fsdata/centermap', function(req, res, next) {
    res.sendFile(__dirname+'/public/centermap.html');
});

app.get('/fs/fsdata/helpmap', function(req, res, next) {
    res.sendFile(__dirname+'/public/helpmap.html');
});

app.get('/fs/fsdata/fehlersensoren', function(req, res, next) {
    res.sendFile(__dirname+'/public/fehlersensoren.html');
});

app.get('/fs/fsdata/fehlerliste', function(req, res, next) {
    res.sendFile(__dirname+'/public/fehlerliste.html');
});

app.get('/fs/fsdata/selsensor', function(req, res, next) {
    res.sendFile(__dirname+'/public/selsensor.html');
});

app.get('/fs/fsdata/ymax', function(req, res, next) {
    res.sendFile(__dirname+'/public/ymax.html');
});

app.get('/fs/fsdata/selnewday', function(req, res, next) {
    res.sendFile(__dirname+'/public/selnewday.html');
});


app.get('/fs/fsdata/erralert', function(req, res, next) {
	  res.sendFile(__dirname+'/public/erralert.html');
	});

var indexs = require('./routes/index');
app.use('/fs/',indexs);

var fsdatas1 = require('./routes/fsdata');
app.use('/fs/fsdata',fsdatas1);

var fsdatas2 = require('./routes/mapdata');
app.use('/fs/mapdata',fsdatas2);

var apidatas = require('./routes/apidata');
app.use('/fs/api',apidatas);


const connect = MongoClient.connect(MONGO_URL, {poolSize:20, useNewUrlParser: true });
connect
    .then(client => {
        app.set('dbase', client.db(MONGOBASE));								    // Übergabe von db
        app.listen(PORT, function () {
            console.log("App listens on port " + PORT);
        })
    })
    .catch(err => {
        console.log(err);
        process.exit(-1);
    });
