function domain_add()
{
	var domain = $("#domain").val();
	var subdir = $("#subdir").val();
	$.ajax({
		type:'POST', url: '?c=domain&a=add', data:'domain=' + domain + '&subdir=' + subdir, async:false,
		success:function(msg){ if (msg != "成功"){ return showAlert(msg); } },
		complete:function(msg){ show_sync(); window.location = window.location; }
	});
}
var dialog = null;
function piao_domain_import()
{
	var overlay = document.createElement('div');
	overlay.className = 'modal-overlay';
	overlay.style.display = 'flex';
	overlay.onclick = function(e) { if (e.target === this) document.body.removeChild(overlay); };
	var box = document.createElement('div');
	box.className = 'modal-box';
	box.onclick = function(e) { e.stopPropagation(); };
	box.style.width = '560px';
	box.innerHTML = '<div class="modal-title">批量添加域名绑定</div>'
		+ '<label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;color:#6e6e73;margin-bottom:12px;"><input id="replace" name="replace" type="checkbox" value="1" checked> 覆盖同名绑定</label>'
		+ '<div style="font-size:13px;color:#6b7280;margin-bottom:10px;">一行一个，域名和目录（或 IP）用空格分割</div>'
		+ '<textarea id="domain_import_value" rows="10" style="width:100%;padding:12px 14px;border:1px solid var(--border-color);border-radius:12px;outline:none;background:var(--panel-bg-soft);font-size:14px;color:var(--text-main);font-family:inherit;resize:vertical;" placeholder="www.cdn.com /wwwroot(或192.168.2.1)"></textarea>'
		+ '<div style="display:flex;justify-content:center;margin-top:14px;gap:10px;">'
		+ '<button class="btn btn-primary" onclick="domain_import();document.body.removeChild(overlay.parentNode?overlay:overlay)">导入</button>'
		+ '<button class="btn btn-secondary" onclick="document.body.removeChild(overlay)">取消</button></div>';
	overlay.appendChild(box);
	document.body.appendChild(overlay);
	dialog = overlay;
}
function domain_import()
{
	var values = $("#domain_import_value").val();
	var replace = $("#replace").prop('checked');
	if (!values) { return false; }
	if (dialog && dialog.parentNode) { document.body.removeChild(dialog); }
	var addmsg = '';
	var last = null;
	var rows = values.split("\n");
	for( var i in rows) {
		var row = rows[i].split(' ');
		var domain = row[0];
		if (!domain) { break; }
		var ip = row[1];
		if (!ip) {
			if (last) { ip = last; }
			else { addmsg += domain + '没有值,增加失败<br>'; continue; }
		}
		$.ajax({
			url:'?c=domain&a=add', type:'get',
			data: { domain:domain, subdir:ip, replace:replace?1:0 },
			async:false,
			success:function(a) {
				addmsg += '<b' + (a == '成功' ? ' style="color:#166534;">' : ' style="color:#b91c1c;">') + domain + ' ' + a + '</b><br>';
				if (a == '成功') { last = ip; }
			}
		});
	}
	if (addmsg) {
		var overlay2 = document.createElement('div');
		overlay2.className = 'modal-overlay';
		overlay2.style.display = 'flex';
		overlay2.onclick = function(e) { if (e.target === this) { document.body.removeChild(overlay2); window.location = window.location; } };
		var box2 = document.createElement('div');
		box2.className = 'modal-box';
		box2.onclick = function(e) { e.stopPropagation(); };
		box2.innerHTML = '<div class="modal-title">批量导入结果</div>'
			+ '<div style="font-size:14px;line-height:1.8;max-height:50vh;overflow-y:auto;">' + addmsg + '</div>'
			+ '<div class="modal-actions"><button class="btn btn-primary" onclick="window.location=window.location">刷新页面</button></div>';
		overlay2.appendChild(box2);
		document.body.appendChild(overlay2);
	} else {
		window.location = window.location;
	}
}
function domain_del(val,id)
{
	showConfirm("确定要删除?", function() {
		$.ajax({
			type:'POST', url: '?c=domain&a=del', data:'domain=' + val, async:false,
			success:function(msg){ if(msg != "成功"){ return showAlert(msg); } },
			complete:function(msg){ show_sync(); window.location.reload(); }
		});
	});
}
