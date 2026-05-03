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
 * @param arg - 조회데이터
 */
function doList(arg) {
	app.lookup("dsList").build(arg);
	setDsData();
}
exports.doList = doList;

/**
 * 불러온 자원제공서비스대분류구분코드를 컬럼으로 매핑
 */
function setColumn() {
	var grdList = app.lookup("grdList");
	var dsSeCd = app.lookup("dsSrvcResrceLclasSeCd");
	var dsSetCol = app.lookup("dsSetCol");

	// 동적으로 생성한 컬럼 그리드에서 삭제(그리드 초기화)
	grdList.resetGrid();

	// 동적으로 생성한 데이터 셋 컬럼 삭제(데이터셋 초기화)
	var colNms = dsSetCol.getColumnNames();
	for (var idx = 0; idx < colNms.length; idx++) {
		var colNm = colNms[idx];
		if (colNm.substr(0, 4) == 'col_') {
			dsSetCol.deleteColumn(colNm)
		}
	}

	if (dsSeCd.getRowCount() > 0) {
		for (var idx = 0; idx < dsSeCd.getRowCount(); idx++) {
			var grdColNm = dsSeCd.getValue(idx, "CMMNS_CD_VALUE_NM");
			var dsColNm = "col_" + dsSeCd.getValue(idx, "CMMNS_CD_VALUE");
			var grdColCnt = grdList.columnCount;
			dsSetCol.addColumn(new cpr.data.header.DataHeader(dsColNm, cpr.data.tabledata.DataType.NUMBER));

			grdList.addColumn({
				columnLayout: [{
					width: "100px"
				}],
				header: [{
					constraint: {
						rowIndex: 0,
						colIndex: grdColCnt
					},
					configurator: function(cell) {
						cell.text = grdColNm;
					}
				}],
				detail: [{
					constraint: {
						rowIndex: 0,
						colIndex: grdColCnt
					},
					configurator: function(cell) {
						cell.columnName = dsColNm;
						cell.style.css({
							"text-align": "right"
						});
						cell.control = (function(){
                            var numberEditor = new cpr.controls.NumberEditor();
                            numberEditor.spinButton = false;
                            numberEditor.bind("value").toDataColumn(dsColNm);
                            return numberEditor;
                        })();
					}
				}]
			});
		}
	}
}

/**
 * dsList를 기반으로 dsSetCol의 데이터 설정
 */
function setDsData() {
	var dsList = app.lookup("dsList");
	var dsSetCol = app.lookup("dsSetCol");

	var colNms = [{
		dataType: "string",
		name: "FCLTY_TYPE_SE_CD_NM"
	}, {
		dataType: "string",
		name: "SXDC_SE_CD_NM"
	}];
	var rowDatas = [];
	var rowData = {};

	for (var idx = 0; idx < dsList.getRowCount(); idx++) {
		var row = dsList.getRow(idx);

		var sprtSeCd = row.getValue("FCLTY_TYPE_SE_CD");
		var sprtSe = row.getValue("FCLTY_TYPE_SE_CD_NM");
		var sxdcSeCd = row.getValue("SXDC_SE_CD_NM");
		var colNm = "col_" + row.getValue("SRVC_RESRCE_LCLAS_SE_CD");
		if (colNm == "col_00") {
			colNm = "SUM"
		}
		var nope = row.getValue("NOPE");

		if (idx < dsSetCol.getColumnCount() - 2) {
			colNms.push({
				dataType: "number",
				name: colNm
			});
		}

		rowData[colNm] = nope;

		if (ValueUtil.isNull(dsList.getValue(idx + 1, "SXDC_SE_CD_NM")) || dsList.getValue(idx + 1, "SXDC_SE_CD_NM") != sxdcSeCd) {
			rowData["FCLTY_TYPE_SE_CD_NM"] = sprtSe;
			rowData["SXDC_SE_CD_NM"] = sxdcSeCd;
			rowDatas.push(rowData);
			rowData = {};
		}
	}

	dsSetCol.parseData({
		"columns": colNms,
		"rows": rowDatas
	});
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {

	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess) {
		if (pbSuccess) {
			setColumn();
		}
	});
}