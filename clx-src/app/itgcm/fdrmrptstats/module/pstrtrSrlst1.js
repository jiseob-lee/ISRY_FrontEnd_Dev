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
	setDsData();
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

/**
 * 불러온 자원제공서비스대분류구분코드를 컬럼으로 매핑
 */
function setColumn() {
	var grdList = app.lookup("grdList");
	var dsSeCd = app.lookup("dsPstrtrSlfrlSeCd");
	var dsSeCd2 = app.lookup("dsPstrtrSlfrlDtlSeCd");
	var dsSetCol = app.lookup("dsSetCol");

	// 동적으로 생성한 컬럼 그리드에서 삭제(그리드 초기화)
	grdList.resetGrid();

	// 동적으로 생성한 데이터 셋 컬럼 삭제(데이터셋 초기화)
	var colNms = dsSetCol.getColumnNames();
	for (var idx = 0; idx < colNms.length; idx++) {
		var colNm = colNms[idx];
		if (colNm.substr(0, 4) == 'col_') {
			dsSetCol.deleteColumn(colNm);
		}
	}

	if (dsSeCd.getRowCount() > 0) {
		for (var idx = 0; idx < dsSeCd.getRowCount(); idx++) {
			var grdColNm = dsSeCd.getValue(idx, "CMMNS_CD_VALUE_NM");
			var dsColNm = "col_" + dsSeCd.getValue(idx, "CMMNS_CD_VALUE");
			var grdColCnt = grdList.columnCount;
			if (dsColNm == "col_02" && dsSeCd2.getRowCount() > 0) {
				var grdColNm2 = "소계";
				var dsColNm2 = dsColNm + "_00";

				dsSetCol.addColumn(new cpr.data.header.DataHeader(dsColNm2, cpr.data.tabledata.DataType.NUMBER));

				grdList.addColumn({
					columnLayout: [{
						width: "100px"
					}],
					header: [{
						constraint: {
							rowIndex: 0,
							colIndex: grdColCnt,
							colSpan: dsSeCd2.getRowCount() + 1
						},
						configurator: function(cell) {
							cell.text = grdColNm;
						}
					}, {
						constraint: {
							rowIndex: 1,
							colIndex: grdColCnt
						},
						configurator: function(cell) {
							cell.text = grdColNm2;
						}
					}],
					detail: [{
						constraint: {
							rowIndex: 0,
							colIndex: grdColCnt
						},
						configurator: function(cell) {
							cell.columnName = dsColNm2;
							cell.style.css({
								"text-align": "right"
							});
						}
					}]
				});
				for (var idx2 = 0; idx2 < dsSeCd2.getRowCount(); idx2++) {
					grdColNm2 = dsSeCd2.getValue(idx2, "CMMNS_CD_VALUE_NM");
					dsColNm2 = dsColNm + "_" + dsSeCd2.getValue(idx2, "CMMNS_CD_VALUE");

					dsSetCol.addColumn(new cpr.data.header.DataHeader(dsColNm2, cpr.data.tabledata.DataType.NUMBER));

					grdList.addColumn({
						columnLayout: [{
							width: "100px"
						}],
						header: [{
							constraint: {
								rowIndex: 1,
								colIndex: grdColCnt + idx2 + 1
							},
							configurator: function(cell) {
								cell.text = grdColNm2;
							}
						}],
						detail: [{
							constraint: {
								rowIndex: 0,
								colIndex: grdColCnt + idx2 + 1
							},
							configurator: function(cell) {
								cell.columnName = dsColNm2;
								cell.style.css({
									"text-align": "right"
								});
							}
						}]
					});
				}
			} else {
				dsSetCol.addColumn(new cpr.data.header.DataHeader(dsColNm, cpr.data.tabledata.DataType.NUMBER));
				
				if (grdColNm.includes("기타")){
					grdColNm = "기타"
				}

				grdList.addColumn({
					columnLayout: [{
						width: "100px"
					}],
					header: [{
						constraint: {
							rowIndex: 0,
							colIndex: grdColCnt,
							rowSpan: 2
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
		var colNm = "col_" + row.getValue("PSTRTR_SLFRL_SE_CD");

		if (colNm == "col_00") {
			colNm = "SUM"
		} else if (colNm == "col_02") {
			colNm = colNm + "_" + row.getValue("PSTRTR_SLFRL_DTL_SE_CD");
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
	
	for(var idx = 0; idx < dsSetCol.getRowCount(); idx++){
	    var sum = 0;
	    for(var idx2 = 0; idx2 < app.lookup("dsPstrtrSlfrlDtlSeCd").getRowCount(); idx2++){
	    	sum += dsSetCol.getValue(idx, 'col_02_'+app.lookup("dsPstrtrSlfrlDtlSeCd").getValue(idx2, 'CMMNS_CD_VALUE'));
	    }
		dsSetCol.setValue(idx, 'col_02_00',sum);
	}
	dsSetCol.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {

	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess) {
		if (pbSuccess) {
			setColumn();
		}
	});
}