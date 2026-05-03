/************************************************
 * @파일명 : uneartMngStats.js
 * @프로그램명 :
 * @작성자 : Lee.Hye.Sun
 * @작성일자: 2023. 1. 4. 오후 5:47:54
 * @수정로그 :
 * [일자, 수정자] 내용
 ************************************************/

//=================================================================================
// [Object Setting]
//=================================================================================
var util = createCommonUtil();

//=================================================================================
// [Function]
//=================================================================================

/**
 * 목록 데이터 조회
 * @param {RowConfigInfo[]} arg - 조회데이터
 */
function doList(arg) {
	app.lookup("dsList").build(arg);
}
exports.doList = doList;

/**
 * @param {String} args - 필드라벨명
 * @param {String} args2 - 단위표시 문구(우측상단)
 * @param {String} args3 - 하단문구
 */
function setFieldLabel(args, args2, args3) {
	app.lookup("comstatstitle1").title = args;
	app.lookup("comstatstitle1").exportExcelTitle = args;
	app.lookup("grdList").fieldLabel = args;
	if (args2){
		app.lookup("grp3").getLayout().setColumnVisible(1, true);
		app.lookup("opt4").putValue(args2);
	}
	if (args3){
		var opt1 = app.lookup("opt1");
		opt1.visible = true;
		opt1.putValue(args3);
	}
}
exports.setFieldLabel = setFieldLabel;

//=================================================================================
// [Control Event Function]
//=================================================================================
