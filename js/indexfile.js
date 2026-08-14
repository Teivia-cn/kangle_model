function indexfile_add()
{
	var file = $("#file").val();
	if (file == "") {
		return showAlert("文件名不能为空");
	}
	var id = $("#id").val();
	$.ajax({
		type:'POST',
		url: '?c=indexfile&a=indexfileAdd',
		data:'file=' + file + '&id=' + id,
		success:function(msg){
			if (msg != "成功") {
				return showAlert(msg);
			}
			window.location.reload();
		}
	});
}
function indexfile_del(val)
{
	showConfirm("确定要删除?", function() {
		$.ajax({
			type:'POST',
			url: '?c=indexfile&a=indexfileDel',
			data:'file=' + val,
			success:function(msg) {
				if (msg != '成功') {
					return showAlert(msg);
				}
				window.location.reload();
			}
		});
	});
}
