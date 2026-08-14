var sortIndex = 2;
var sortDesc = false;
var rqs=new Array();

function $(id)
{
	if (document.getElementById) {
		return document.getElementById(id);
	} else if (document.all){
		return document.all(id);
	}
	return document.layers[id];
}

function escapeHtml(str)
{
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function showRequest()
{
	var s = '<table class="card-table" style="width:100%;border-collapse:collapse;">';
	s += '<thead><tr>';
	s += '<th><a href="javascript:sortrq(1)" style="color:inherit;">源地址</a></th>';
	s += '<th><a href="javascript:sortrq(2)" style="color:inherit;">时间</a></th>';
	s += '<th><a href="javascript:sortrq(3)" style="color:inherit;">状态</a></th>';
	s += '<th><a href="javascript:sortrq(4)" style="color:inherit;">请求</a></th>';
	s += '<th><a href="javascript:sortrq(5)" style="color:inherit;">网址</a></th>';
	s += '</tr></thead><tbody>';
	for (var i = 0; i < rqs.length; i++) {
		s += '<tr>';
		for (var j = 1; j < rqs[i].length; j++) {
			var cell = escapeHtml(rqs[i][j]);
			if (j == 1) {
				s += '<td><span style="font-weight:500;color:var(--text-main);">' + cell + '</span>' +
					 '<a href="javascript:banip(\'' + escapeHtml(rqs[i][j]) + '\')" class="btn btn-sm btn-danger" style="margin-left:8px;vertical-align:middle;">禁止</a></td>';
			} else if (j == 3) {
				s += '<td><span class="badge badge-blue">' + cell + '</span></td>';
			} else {
				s += '<td>' + cell + '</td>';
			}
		}
		s += '</tr>';
	}
	s += '</tbody></table>';
	$('rq').innerHTML = s;
}
function banip(ip)
{
	var i = ip.substr(0,ip.indexOf(":"));
	showPrompt("禁止时间:分钟(0为永久)", '0', function(life_time) {
		if (life_time == "") {
			life_time = 60;
		}
		var url ="?c=banip&a=addBanip&ajax=1&ip=" + i + "&life_time=" + life_time;
		jQuery.get(url,function (msg) {
			if (msg != '成功') {
				showAlert(msg);
			}
			window.location.reload();
		});
	});
}
function sortRequest(a,b)
{
	if (sortIndex==2) {
		if (sortDesc) {
			return b[sortIndex] - a[sortIndex];
		} else {
			return a[sortIndex] - b[sortIndex];
		}
	}
	if(sortDesc){
		return b[sortIndex].localeCompare(a[sortIndex]);
	}
	return a[sortIndex].localeCompare(b[sortIndex]);
}
function sortrq(index)
{
	if(sortIndex!=index){
		sortDesc = false;
		sortIndex = index;
	} else {
		sortDesc = !sortDesc;
	}
	rqs.sort(sortRequest);
	showRequest();
}
