/************************************************
 * counsWorkSchedulerDay.js
 * Created at 2022. 3. 11. 오전 10:40:40.
 *
 * @author Youminsang
 ************************************************/

//=================================================================================
// [Object Setting]
//=================================================================================

var mnDate;
/**@type Array*/
var maInfoData;

/* 데이터 셋 컬럼명 */
var msConsName, msInsDate, msColVal1, msColVal2, msHoliYn, msHoliReason;

/* 색상 */
var msHolidayColor = "#ff7272"; // 토,일 날짜 색상
var msItemBackColor = "#f4f5f6"; // item 시간 구분을 위한 배경색상 #C1E0FF
var msConsNmColor = "#0080FF"; // 상담사 이름 색상

//=================================================================================
// [Function]
//=================================================================================		

/**
 * 컨텐츠에 아이템을 생성합니다.
 * @param {cpr.data.IDataRow} poRowInfo 구성정보
 * @param {Boolean} pbBackColor 배경색상 적용 여부
 */
function createItem(poRowInfo, pbBackColor) {
	
	var container = app.getContainer();
	var vsSchedulerType = app.getAppProperty("scheldulerType");
	var vsItemTextAlign = app.getAppProperty("itemTextAlign");
	var grpItem = new cpr.controls.Container("grpItem");
	
	if (app.getAppProperty("useItemClickEvent")) {
		grpItem.style.css({
			"cursor": "pointer"
		});
	}
	
	if (pbBackColor) {
		grpItem.style.css({
			"background-color": msItemBackColor
		});
	}
	
	// Layout
	var verticalLayout = new cpr.controls.layouts.VerticalLayout();
	verticalLayout.spacing = 0;
	verticalLayout.topMargin = 2.5;
	verticalLayout.bottomMargin = 2.5;
	verticalLayout.leftMargin = 5;
	verticalLayout.rightMargin = 5;
	grpItem.setLayout(verticalLayout);
	
	// 스케쥴러 타입에 따른 컨텐츠 생성
	
	(function(container) {
		var vsConsNm = poRowInfo.getValue(msConsName);
		var vsHoliReason = poRowInfo.getValue(msHoliReason);
		
		// 휴가 사유 값이 있을경우
		if (!ValueUtil.isNull(vsHoliReason)) {
			var vcGrpNm = new cpr.controls.Container("grp1");
			// Layout
			var voFormLot = new cpr.controls.layouts.FormLayout();
			voFormLot.scrollable = false;
			voFormLot.topMargin = "0px";
			voFormLot.rightMargin = "0px";
			voFormLot.bottomMargin = "0px";
			voFormLot.leftMargin = "0px";
			if (vsItemTextAlign == "center") {
			    voFormLot.setColumns(["1fr", "30px", "30px", "1fr"]);
                voFormLot.setColumnAutoSizing(1, true);
                voFormLot.setColumnAutoSizing(2, true);
			} else {
			    voFormLot.setColumns(["30px", "1fr"]);
                voFormLot.setColumnAutoSizing(0, true);
			}
			voFormLot.setRows(["1fr"]);
			vcGrpNm.setLayout(voFormLot);
			(function(container) {
				var optConsNm = new cpr.controls.Output("optConsNm");
				optConsNm.value = "[" + vsConsNm + "]";				
				optConsNm.style.css({					
					"color": msConsNmColor,
					"text-align" : vsItemTextAlign,
					"padding-top": "0px",
					"padding-left": "5px",
					"padding-bottom": "0px",
					"padding-right": "0px"
				});
				
				if (vsItemTextAlign == "center") {
                    container.addChild(optConsNm, {
                        "colIndex": 1,
                        "rowIndex": 0
                    });
                } else {
                    container.addChild(optConsNm, {
                        "colIndex": 0,
                        "rowIndex": 0
                    });
                }
				
				var optHoliReason = new cpr.controls.Output("optHoliReason");
				optHoliReason.value = "[" + vsHoliReason + "]";
				optHoliReason.style.css({					
					"color": "#ff0000",					
					"padding-top": "0px",
					"padding-left": "0px",
					"padding-bottom": "0px",
					"padding-right": "5px"
				})
				
				if (vsItemTextAlign == "center") {
				    container.addChild(optHoliReason, {
                        "colIndex": 2,
                        "rowIndex": 0
                    });
				} else {
				    container.addChild(optHoliReason, {
                        "colIndex": 1,
                        "rowIndex": 0
                    });
				}
				
			})(vcGrpNm);
			container.addChild(vcGrpNm, {
				"width": "100px",
				"height": "20px"
			});
		} else {
			var outConsNm = new cpr.controls.Output("optConsNm");
			if (!ValueUtil.isNull(vsConsNm)) {
				outConsNm.value = "[" + vsConsNm + "]";
				outConsNm.style.css("color", msConsNmColor);
				outConsNm.style.css("text-align", vsItemTextAlign);
			}
			
			container.addChild(outConsNm, {
				"width": "100px",
				"height": "20px"
			});
		}
		
		if (vsSchedulerType == "workTime") {
			var vsColVal = poRowInfo.getValue(msColVal1);
			if (!ValueUtil.isNull(vsColVal)) {
				var optTime = new cpr.controls.Output("optTime");
				optTime.style.css("text-align", vsItemTextAlign);
				optTime.value = vsColVal + " ~ " + poRowInfo.getValue(msColVal2);
				container.addChild(optTime, {
					"autoSize": "none",
					"width": "250px",
					"height": "20px"
				});
			}
		} else if (vsSchedulerType == "counselorWork") {
			var vsColVal1 = poRowInfo.getValue(msColVal1);
			var vsColVal2 = poRowInfo.getValue(msColVal2);
			if (!ValueUtil.isNull(vsColVal1) || !ValueUtil.isNull(vsColVal2)) {
				var optItem = new cpr.controls.Output("optItem");
				optItem.style.css("text-align", vsItemTextAlign);
				var vsOptVal = "";
				
				if (vsColVal1 == "Y") vsOptVal += "[게시판]";
				if (vsColVal2 == "Y") vsOptVal += "[채팅]";
				
				optItem.value = vsOptVal;
				container.addChild(optItem, {
					"autoSize": "none",
					"width": "250px",
					"height": "20px"
				});
			}
		} else if (vsSchedulerType == "counsCount") {
			var vsColVal1 = poRowInfo.getValue(msColVal1);
			var vsColVal2 = poRowInfo.getValue(msColVal2);
			var vsOptVal = "";
			var optItem = new cpr.controls.Output("optItem");
			optItem.style.css("text-align", vsItemTextAlign);
			if (!ValueUtil.isNull(vsColVal1)) {
				vsOptVal += "[ " + vsColVal1 + "건 ]";
			}
			
			if (!ValueUtil.isNull(vsColVal2)) {
				vsOptVal += "[ " + vsColVal2 + "건 ]";
			}
			
			optItem.value = vsOptVal;
			container.addChild(optItem, {
				"autoSize": "none",
				"width": "250px",
				"height": "20px"
			});
		} else {
			var vsColVal1 = poRowInfo.getValue(msColVal1);
			var vsColVal2 = poRowInfo.getValue(msColVal2);
			var vsOptVal = "";
			var optItem = new cpr.controls.Output("optItem");
			optItem.style.css("text-align", vsItemTextAlign);
			if (!ValueUtil.isNull(vsColVal1)) {
				vsOptVal += "[" + vsColVal1 + "]";
			}
			
			if (!ValueUtil.isNull(vsColVal2)) {
				vsOptVal += "[" + vsColVal2 + "]";
			}
			
			optItem.value = vsOptVal;
			container.addChild(optItem, {
				"autoSize": "none",
				"width": "250px",
				"height": "20px"
			});
		}
		
	})(grpItem);
	
	grpItem.addEventListener("click", function(e) {
		var event = new cpr.events.CAppEvent("item");
		event.userData = {
			"date": mnDate,
			"itemData": poRowInfo.getRowData()
		}
		app.dispatchEvent(event);
	});
	
	// 부모 레이아웃이 프리폼 1fr로 적용되어 있기 때문에 부모 크기로 적용되며 width, height값은 중요하지않습니다.
	container.addChild(grpItem, {
		"width": "100px",
		"height": "45px"
	});
}

//=================================================================================
// [Control Event]
//=================================================================================     

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
	
	var vcOptDay = app.lookup("optDay");
	var vsScheldulerType = app.getAppProperty("scheldulerType");
	var vsUseRowDivColor = app.getAppProperty("useRowDivisionColor");
	
	var vnDay = moment(String(mnDate)).format("D");
	vcOptDay.value = vnDay;
	
	if (app.getAppProperty("useDayClickEvent")) {
		vcOptDay.tooltip = "일자별 상세조회";
		vcOptDay.style.css({
			"cursor": "pointer"
		});
	}
	
	var vsDay = moment(String(mnDate)).locale("en").format("ddd").toUpperCase();
	
	if (app.getAppProperty("useHolidayColor")) {
		if (vsDay == "SUN" || vsDay == "SAT") {
			vcOptDay.style.css("color", msHolidayColor);
		}
	}
	
	var vbBackColor = false;
	
	if (ValueUtil.isNull(maInfoData)) return;
	
	if (vsScheldulerType == "workTime") {
		
		var vsBeforeStartTime = maInfoData[0].getValue(msColVal1);
		
		maInfoData.forEach(function(rowData, idx) {
			
			// 컨텐츠 아이템 생성   
			createItem(rowData, vbBackColor);
			
			if (vsUseRowDivColor) {
				if (idx + 1 < maInfoData.length) {
					var vsNextStartTime = maInfoData[idx + 1].getValue(msColVal1);
					
					if (vsBeforeStartTime != vsNextStartTime) {
						vsBeforeStartTime = vsNextStartTime;
						
						if (vbBackColor) {
							vbBackColor = false;
						} else {
							vbBackColor = true;
						}
					}
				}
			}
		});
	} else {
		
		maInfoData.forEach(function(rowData, idx) {
			// 컨텐츠 아이템 생성   
			createItem(rowData, vbBackColor);
			
			if (vsUseRowDivColor) {
				if (vbBackColor) {
					vbBackColor = false;
				} else {
					vbBackColor = true;
				}
			}
		});
	}
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
	if (e.property == "date") {
		mnDate = e.newValue;
	} else if (e.property == "infoData") {
		maInfoData = e.newValue
	} else if (e.property == "colConsName") {
		msConsName = e.newValue;
	} else if (e.property == "colDate") {
		msInsDate = e.newValue;
	} else if (e.property == "colValData") {
		/**@type Array*/
		var vaColValData = e.newValue.split(",");
		
		// 시작시간, 종료시간, 게시판여부, 채팅여부, 건수 순서
		vaColValData.forEach(function(each, idx) {
			if (idx == 0) {
				msColVal1 = vaColValData[0];
			} else if (idx == 1) {
				msColVal2 = vaColValData[1];
			}
		});
		
	} else if (e.property == "colHoliYn") {
		msHoliYn = e.newValue;
	} else if (e.property == "colHoliReason") {
		msHoliReason = e.newValue;
		
	} else if (e.property == "showInsertButton") {
		app.lookup("optInsertBtn").visible = e.newValue;
	}
}

/*
 * 아웃풋(optInsertBtn)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptInsertBtnClick( /* cpr.events.CMouseEvent */ e) {
	/** 
	 * @type cpr.controls.Output
	 */
	var optInsertBtn = e.control;
	
	var event = new cpr.events.CAppEvent("insert");
	event.userData = {
		"date": mnDate
	}
	
	app.dispatchEvent(event);
}

/*
 * 아웃풋(optDay)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptDayClick( /* cpr.events.CMouseEvent */ e) {
	/** 
	 * @type cpr.controls.Output
	 */
	var optDay = e.control;
	
	var event = new cpr.events.CAppEvent("day");
	event.userData = {
		"date": mnDate
	}
	
	app.dispatchEvent(event);
}