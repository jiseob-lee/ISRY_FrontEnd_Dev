/************************************************
 * @파일명 : Holiday.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 3. 10. 오후 3:00:16
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var dateArr = [];

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    deleteAllItems();
    
	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
			
			var dsList = app.lookup("dsList");
			var rows = dsList.getRowDataRanged();

			var calendar = app.lookup("cal1");

			console.log("current 1", calendar.current);
			
			dateArr = [];
			
			for (var i=0; i < rows.length; i++) {
				
				var row = rows[i];
				
				var startDate = row["START_DATE"].substr(0, 4) + "-" + row["START_DATE"].substr(4, 2) + "-" + row["START_DATE"].substr(6, 2);
				var endDate = row["END_DATE"].substr(0, 4) + "-" + row["END_DATE"].substr(4, 2) + "-" + row["END_DATE"].substr(6, 2);
                
                //console.log("startDate", startDate);
                //console.log("endDate", endDate);
                
                for (var j = Number(row["START_DATE"]); j <= Number(row["END_DATE"]);) {
                    var date1 = String(j).substr(0, 4) + "년 " + Number(String(j).substr(4, 2)) + "월 " + Number(String(j).substr(6, 2)) + "일";
                    if (dateArr.indexOf(date1) == -1) {
                        dateArr.push(date1);
                    }
                    var date2 = moment(String(j));
                    j = Number(date2.add(1, "days").format('YYYYMMDD'));
                }
							
	            /* 선행데이터 생성 */
	            var item = new cpr.controls.CalendarItem(
	            	//row["HOLIDAY_NAME"], new Date(row["START_DATE"]), new Date(row["END_DATE"])
	            	row["HOLIDAY_NAME"], new Date(startDate), new Date(endDate)
	            );
	            
	            //var item = calendar.findItem({label: row["HOLIDAY_NAME"], start:new Date(startDate), end:new Date(endDate)});
	            var item1 = calendar.findItem(function(item){
					return moment(item.start).isSame(moment(startDate)) &&
					moment(item.end).isSame(moment(endDate)) &&
					(item.label == row["HOLIDAY_NAME"]);
				});
	            //console.log("item1", item1.label);
	            
	            if (item1 == null) {
	            	calendar.addItem(item);
	            }
            }

			
			calendar.redraw();
            //util.Control.redraw(app, ["cal1"]);
            
			if (psStatus == "save") {
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			} else {
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
			
			//console.log("dateArr", dateArr);

            setTimeout(function(){
                $("div[aria-label]").each(function(index, item) {
                    $(item).removeClass("cl-calendar-item-exists");
                });
                $("div[aria-label]").each(function(index, item) {
                    if (dateArr.indexOf($(this).attr("aria-label")) > -1) {
                        //console.log(index + " : " + $(this).attr("aria-label"));
                        $(item).addClass("cl-calendar-item-exists");
                    }
                });
            }, 200);

		}
	});
}

/**
 * 데이터 저장
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdId")) return false;
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
		}
	});
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            
        }
               
    }, initValue);   
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	doList();
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdId", "CRM")) {
		return false;
	}
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
}



/*
 * 캘린더에서 item-click 이벤트 발생 시 호출.
 * Calendar의 아이템을 클릭 할 때 발생하는 이벤트. relativeTargetName, item을 통해 정보를 얻을 수 있습니다.
 */
function onCal1ItemClick(/* cpr.events.CItemEvent */ e){
    /** 
     * @type cpr.controls.Calendar
     */
    //var cal1 = e.control;
    var cal1 = app.lookup("cal1");
    
    console.log("item click.");
    //var date = e.targetObject;
    //console.log("date", date);
    //var voCalendarItems = cal1.get
    
    var items = cal1.getSelectedItems();
    
    //console.log("items[0]", items[0]);
    //console.log("items[0].start", items[0]["start"]);
    //console.log("items[0].end", items[0]["end"]);
    //console.log("items[0].value", items[0]["value"]);
    //console.log("items[0].label", items[0]["label"]);
    //console.log("items[0].row", items[0]["row"]);
    
    if (items[0] != null) {
        
        var startDate = items[0]["start"];
        var endDate = items[0]["end"];
        var itemName = items[0]["label"];
        
        var startStr = dateToStr(startDate);
        var endStr = dateToStr(endDate);
        
        var dmItem = app.lookup("dmItem");
        dmItem.setValue("START_DATE", startStr);
        dmItem.setValue("END_DATE", endStr);
        dmItem.setValue("HOLIDAY_NAME", itemName);
        dmItem.setValue("PREV_START_DATE", startStr);
        dmItem.setValue("PREV_END_DATE", endStr);
        dmItem.setValue("PREV_HOLIDAY_NAME", itemName);
    
    	var btn1 = app.lookup("btn1");
    	btn1.value = "수정";
    	
        util.Control.redraw(app, ["grpSearchContents"]);
	}
	
	if (e.relativeTargetName == "more") {
        
        copyList();
        
	    var date = e.targetObject.date;
	    var voCalendarItems = cal1.getItemsByDate(date);
	    var voAnniversaries = cal1.getAnniversariesByDate(date);
	    
        util.Dialog.open(app, "app/itgcms/sysmgmt/11_holiday/HolidayViewDateItems", "공휴일 더보기", 600, 360, function(e) {
            
            var dialog = e.control;
            
            doList();
            
        }, {"voCalendarItems" : voCalendarItems, "date" : date});
        
	}
}

function dateToStr(d) {
	var str = "";
	str += d.getFullYear() + "-";
	if (d.getMonth() + 1 < 10) {
		str += "0" + (d.getMonth() + 1) + "-";
	} else {
		str += (d.getMonth() + 1) + "-";
	}
	if (d.getDate() < 10) {
        str += "0" + d.getDate();
	} else {
	    str += d.getDate();
	}
	return str; 
}


/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick2(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnReset = e.control;
    
    var dmItem = app.lookup("dmItem");
    dmItem.clear();

	var btn1 = app.lookup("btn1");
	btn1.value = "등록";

    util.Control.redraw(app, ["grpSearchContents"]);
}


/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    //var btn1 = e.control;
	
	var btn1 = app.lookup("btn1");
	var calendar = app.lookup("cal1");
	
	var dmItem = app.lookup("dmItem");
	
	if (dmItem.getValue("HOLIDAY_NAME") == null || dmItem.getValue("HOLIDAY_NAME") == "") {
		util.Msg.alert(app, "일정 명칭이 빈 값입니다.");
		return;
	}
	if (dmItem.getValue("START_DATE") == null || dmItem.getValue("START_DATE") == "") {
		util.Msg.alert(app, "시작일이 빈 값입니다.");
		return;
	}
	if (dmItem.getValue("END_DATE") == null || dmItem.getValue("END_DATE") == "") {
		util.Msg.alert(app, "종료일이 빈 값입니다.");
		return;
	}
	if (dmItem.getValue("START_DATE") > dmItem.getValue("END_DATE")) {
		util.Msg.alert(app, "시작일은 종료일보다 클 수 없습니다.");
		return;
	}
	
	
	if (btn1.value == "수정") {
		util.Submit.send(app, "subModify", function(pbSuccess) {
			if (pbSuccess) {
				
				util.Msg.alert(app, "수정되었습니다.", null, function(){
					 
					var items = calendar.getSelectedItems();
					//var dmItem = app.lookup("dmItem")
					//var row = dmItem.getDatas();
					
					//var startDate = row["PREV_START_DATE"].substr(0, 4) + "-" + row["PREV_START_DATE"].substr(4, 2) + "-" + row["PREV_START_DATE"].substr(6, 2);
					//var endDate = row["PREV_END_DATE"].substr(0, 4) + "-" + row["PREV_END_DATE"].substr(4, 2) + "-" + row["PREV_END_DATE"].substr(6, 2);

					//console.log("startDate 1", startDate);
					//console.log("endDate 1", endDate);
					
					//var item1 = calendar.findItem(function(item){
						//return moment(item.start).isSame(moment(startDate)) &&
						//moment(item.start).isSame(moment(endDate)) &&
						//(item.label == row["PREV_HOLIDAY_NAME"]);
					//});
					
					if (items[0] != null) {
						calendar.deleteItem(items[0]);
					}
					
					doList();
				 });
			}
		});
		
	} else {

		util.Submit.send(app, "subSave", function(pbSuccess) {
			if (pbSuccess) {
				util.Msg.alert(app, "저장되었습니다.", null, function(){
					 doList();
				 });
			}
		});
	}
	
	    
    //var calendar_1 = app.lookup("cal1");
    
    //var dmItem = app.lookup("dmItem");
    dmItem.clear();
    
    //console.log(dmItem.getValue("HOLIDAY_NAME"));
    //console.log(dmItem.getValue("START_DATE"));
    //console.log(dmItem.getValue("END_DATE"));
    
    /* 선행데이터 생성 */
    //var item_1 = new cpr.controls.CalendarItem(
        //dmItem.getValue("HOLIDAY_NAME"), 
        //new Date(dmItem.getValue("START_DATE")), 
        //new Date(dmItem.getValue("END_DATE"))
    //);
    
    //calendar_1.addItem(item_1);
    
    //dmItem.setValue("START_DATE", "");
    //dmItem.setValue("END_DATE", "");
    //dmItem.setValue("HOLIDAY_NAME", "");

	
	btn1.value = "등록";
	
    util.Control.redraw(app, ["cal1", "grpSearchContents"]);
}

/*
 * "엑셀 업로드" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
	var btn2 = e.control;
	
    util.Dialog.open(app, "app/itgcms/sysmgmt/11_holiday/HolidayExcelUpload", "공휴일 엑셀 업로드", 640, 660, function(e) {
        
        var dialog = e.control;
        
        //if (dialog.returnValue != null) {
            
        doList();
                
        //}
        
    }, { "orgCode" : "orgCode" });
    
}

/*
 * "삭제" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
	var btn3 = e.control;
	
	if (confirm("삭제하시겠습니까?")) {
		
		util.Submit.send(app, "subDelete", function(pbSuccess){
			if(pbSuccess){
				
				util.Msg.alert(app, "삭제되었습니다.", null, function(){
					 
					var calendar = app.lookup("cal1");
					var items = calendar.getSelectedItems();
					
					if (items[0] != null) {
						calendar.deleteItem(items[0]);
					}
					
					var dmItem = app.lookup("dmItem");
					dmItem.clear();
		
					doList();
				 });
			}
		});
	}
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti1ValueChange(e){
	var dti1 = e.control;
	if (!checkDate()) {
		dti1.value = "";
	}
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti2ValueChange(e){
	var dti2 = e.control;
	if (!checkDate()) {
		dti2.value = "";
	}
}

function checkDate() {
	var dti1 = app.lookup("dti1");
	var dti2 = app.lookup("dti2");
	if (dti1.value != null && dti1.value != "" && dti2.value != null && dti2.value != "") {
	    console.log("dti1", dti1.value);
	    console.log("dti2", dti2.value);
		if (dti1.value > dti2.value) {
			util.Msg.alert(app, "시작일은 종료일보다 클 수 없습니다.");
			return false;
		}
	}
	return true;
}

function copyList() {
    
    /** @type cpr.data.DataSet */
    var dsList = app.lookup("dsList");
    
    /** @type cpr.data.DataSet */
    var dsList2 = app.lookup("dsList2");
    
    for (var i = dsList2.getRowCount() - 1; i >= 0; i--) {
        dsList2.deleteRow(i);
    }
    
    dsList2.commit();
    
    dsList.copyToDataSet(dsList2);
    
    dsList2.commit();
}

function deleteAllItems() {
    
    /** @type cpr.data.DataSet */        
    var dsList = app.lookup("dsList2");
    var rows = dsList.getRowDataRanged();

    var calendar = app.lookup("cal1");
    
    //console.log("rows.length", rows.length);
    
    for (var i=0; i < rows.length; i++) {
        
        var row = rows[i];
        
        var startDate = row["START_DATE"].substr(0, 4) + "-" + row["START_DATE"].substr(4, 2) + "-" + row["START_DATE"].substr(6, 2);
        var endDate = row["END_DATE"].substr(0, 4) + "-" + row["END_DATE"].substr(4, 2) + "-" + row["END_DATE"].substr(6, 2);

        //console.log("startDate", startDate);
        //console.log("endDate", endDate);
                        
        /* 선행데이터 생성 */
        var item = new cpr.controls.CalendarItem(
            //row["HOLIDAY_NAME"], new Date(row["START_DATE"]), new Date(row["END_DATE"])
            row["HOLIDAY_NAME"], new Date(startDate), new Date(endDate)
        );
        
        //var item = calendar.findItem({label: row["HOLIDAY_NAME"], start:new Date(startDate), end:new Date(endDate)});
        var item1 = calendar.findItem(function(item){
            return moment(item.start).isSame(moment(startDate)) &&
            moment(item.end).isSame(moment(endDate)) &&
            (item.label == row["HOLIDAY_NAME"]);
        });
        //console.log("item1", item1.label);
        
        if (item1 != null) {
            calendar.deleteItem(item);
        }
    }

    calendar.redraw();
    
    /** @type cpr.data.DataSet */
    var dsList2 = app.lookup("dsList2");
    
    for (var i = dsList2.getRowCount() - 1; i >= 0; i--) {
        dsList2.deleteRow(i);
    }
    
    dsList2.commit();
    
}

/*
 * 캘린더에서 navigate 이벤트 발생 시 호출.
 * Calendar의 다음 또는 이전 달력으로 이동 했을때 발생하는 이벤트.
 */
function onCal1Navigate(e){
    var cal1 = e.control;
    
    console.log("maxDate", cal1.maxDate);
    console.log("minDate", cal1.minDate);
    console.log("current", cal1.current);
    console.log("defaultDate", cal1.defaultDate);
    
    //console.log("dateArr", dateArr);
    setTimeout(function(){
        $("div[aria-label]").each(function(index, item) {
            $(item).removeClass("cl-calendar-item-exists");
        });
        $("div[aria-label]").each(function(index, item) {
            if (dateArr.indexOf($(this).attr("aria-label")) > -1) {
                //console.log(index + " : " + $(this).attr("aria-label"));
                $(item).addClass("cl-calendar-item-exists");
            }
        });
    }, 200);
    
}

/*
 * 캘린더에서 value-change 이벤트 발생 시 호출.
 * Calendar의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCal1ValueChange(e){
    var cal1 = e.control;
    
    var dmItem = app.lookup("dmItem");
    dmItem.setValue("START_DATE", "");
    dmItem.setValue("END_DATE", "");
    dmItem.setValue("HOLIDAY_NAME", "");
    dmItem.setValue("PREV_START_DATE", "");
    dmItem.setValue("PREV_END_DATE", "");
    dmItem.setValue("PREV_HOLIDAY_NAME", "");

    util.Control.redraw(app, ["grpSearchContents"]);
    
    var btn1 = app.lookup("btn1");
    btn1.value = "등록";
    
    setTimeout(function(){
        $("div[aria-label]").each(function(index, item) {
            if (dateArr.indexOf($(this).attr("aria-label")) > -1) {
                //console.log(index + " : " + $(this).attr("aria-label"));
                $(item).addClass("cl-calendar-item-exists");
            } else if (dateArr.indexOf($(this).attr("aria-label").substr(5)) > -1) {
                //console.log(index + " : " + $(this).attr("aria-label"));
                $(item).addClass("cl-calendar-item-exists");
            }
        });
    }, 200);
    
}

/*
 * 버튼(btnReset2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReset2Click(e){
    var btnReset2 = e.control;
    
    var dmItem = app.lookup("dmItem");
    dmItem.clear();

    var btn1 = app.lookup("btn1");
    btn1.value = "등록";

    util.Control.redraw(app, ["grpSearchContents"]);
}

/*
 * 캘린더에서 date-click 이벤트 발생 시 호출.
 * Calendar의 날짜를 클릭 했을때 발생하는 이벤트.
 */
function onCal1DateClick(e){
	var cal1 = e.control;
	alert(cal1.current);
}
