/************************************************
 * cmnAuthInsert.js
 * Created at 2022. 7. 26. 오후 7:41:54.
 *
 * @author rg2000
 ************************************************/

var util = createCommonUtil();

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function(){
	// TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
	return "";
};

/*
 * "권한 부여" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
	var btn1 = e.control;
	
	var vsUserIds = app.getAppProperty("userIds");
	var vsGroupAuths = app.getAppProperty("groupAuths");
	
	if (vsUserIds == null || vsUserIds == "") {
		alert("사용자 아이디를 입력해주시기 바랍니다.");
		return;
	}
	if (vsGroupAuths == null || vsGroupAuths == "") {
		alert("그룹 권한을 입력해주시기 바랍니다.");
		return;
	}
	
	var arrUserIds = vsUserIds.split(",");
	var arrGroupAuths = vsGroupAuths.split(",");
	
	var dsUserId = app.lookup("dsUserId");
	var dsGroupAuthId = app.lookup("dsGroupAuthId");
	
	dsUserId.clear();
	for (var i=0; i < arrUserIds.length; i++) {
		var rowData = { userId : arrUserIds[i].trim() };
		dsUserId.addRowData(rowData);
	}
	dsUserId.commit();
	
	dsGroupAuthId.clear();
	for (var i=0; i < arrGroupAuths.length; i++) {
		var rowData = { authId : arrGroupAuths[i].trim() };
		dsGroupAuthId.addRowData(rowData);
	}
	dsGroupAuthId.commit();
	
	util.Submit.send(app, "subSaveAuths", function(pbSuccess) {
		if (pbSuccess) {
			alert("권한이 부여되었습니다.");
		}
	});
}
