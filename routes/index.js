var express = require('express');
var router = express.Router();
//Version
var pkg = require('../package.json');


var idx = 'index';
var mapit = 'mapit';
var title = 'Feinstaub';

const MAINT = (process.env.MAINTENANCE=="true");
const MOVE = (process.env.MOVE=="true")

if (MAINT==true) {
    idx = 'maintenance';
    mapit = 'maintenance';
}

if (MOVE==true) {
    idx = 'umzug';
    mapit = 'umzug';
}

// GET home page.
router.get('/', function(req, res, next) {
    res.render(mapit, {
        title: 'Feinstaub-Map',
        version: pkg.version,
        date: pkg.date,
        name: 'map',
        param: req.query.addr,
        stday: req.query.stday,
        showAllMap: req.query.mall,
        csensor: req.query.sid
    });
});


router.get('/:nam', function(req, res, next) {
	var name = req.params.nam;
    if(name == 'index') {
        idx = 'index';
        name = '140';
        title += '_I';
    }
    if (name == 'map') {
    	res.render(mapit, {
    		title: 'Feinstaub-Map',
    		version : pkg.version,
    		date : pkg.date,
            param: req.query.addr,
            stday: req.query.stday,
            showAllMap: req.query.mall,
            csensor: req.query.sid,
    		name: 'map'});
    } else {
    res.render(idx, {
        title: title+'-'+name,
        version : pkg.version,
        date : pkg.date,
        param: req.query.addr,
        stday: req.query.stday,
        name : name});
    }
});

module.exports = router;
