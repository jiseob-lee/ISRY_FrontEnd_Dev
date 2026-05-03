/************************************************
 * @파일명 : HolidayViewDateItems.js
 * @프로그램명 :  
 * @작성자 : Lee.Ji.Seob
 * @작성일자: 2022. 10. 6. 오전 10:58:56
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
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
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

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue) {
        
        var voCalendarItems = voInitValue["voCalendarItems"];
        
        var date = voInitValue["date"];
    
        var dmDate = app.lookup("dmDate");
        dmDate.setValue("date", getDateStr(date));
        
        var grdList = app.lookup("grdList");
        
        if (voCalendarItems != null && voCalendarItems.length > 0) {
            for (var i=0; i < voCalendarItems.length; i++) {
                //console.log(i, voCalendarItems[i]);
                
                var item = {
                    label : voCalendarItems[i].label,
                    start : getDateStr2(voCalendarItems[i].start),
                    end : getDateStr2(voCalendarItems[i].end),
                    
                    labelPrev : voCalendarItems[i].label,
                    startPrev : getDateStr2(voCalendarItems[i].start),
                    endPrev : getDateStr2(voCalendarItems[i].end)
                };
                
                grdList.insertRowData(i, true, item);
            }
        }
        
        var dsList = app.lookup("dsList");
        dsList.commit();
        
        util.Control.redraw(app, ["opt1"]);
    }
}

function getDateStr(date) {
    if (date == null) {
        return "";
    }
    
    var y = date.getFullYear();
    var m = date.getMonth() + 1;
    var d = date.getDate();

    var dateStr = y + "년 " + m + "월 " + d + "일";
    
    return dateStr;
}

function getDateStr2(date) {
    if (date == null) {
        return "";
    }
    
    var y = date.getFullYear();
    var m = date.getMonth() + 1;
    var d = date.getDate();

    var dateStr = y + "" + (m < 10 ? "0" + m : m) + "" + (d < 10 ? "0" + d : d);
        
    return dateStr;
}


/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    app.close();
}

/*
 * "수정" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    //var btn1 = app.lookup("btn1");
    //var calendar = app.lookup("cal1");
    
    var grdList = app.lookup("grdList");
    var data = grdList.getDataRow(grdList.getSelectedRowIndex()).getRowData();
    var dmItem = app.lookup("dmItem");
    dmItem.setValue("HOLIDAY_NAME", data["label"]);
    dmItem.setValue("START_DATE", data["start"]);
    dmItem.setValue("END_DATE", data["end"]);
    dmItem.setValue("PREV_HOLIDAY_NAME", data["labelPrev"]);
    dmItem.setValue("PREV_START_DATE", data["startPrev"]);
    dmItem.setValue("PREV_END_DATE", data["endPrev"]);
    
    //var dmItem = app.lookup("dmItem");
    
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
        
        console.log("START_DATE", dmItem.getValue("START_DATE"));
        console.log("END_DATE", dmItem.getValue("END_DATE"));
        
        util.Msg.alert(app, "시작일은 종료일보다 클 수 없습니다.");
        return;
    }
    
    
    util.Submit.send(app, "subModify", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.alert(app, "수정되었습니다.");
            
            var dsList = app.lookup("dsList");
            var rowIndex = grdList.getSelectedRowIndex();
            dsList.setValue(rowIndex, "labelPrev", data["label"]);
            dsList.setValue(rowIndex, "startPrev", data["start"]);
            dsList.setValue(rowIndex, "endPrev", data["end"]);
            
            dsList.commit();
            
            //var items = calendar.getSelectedItems();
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
            
            //if (items[0] != null) {
                //calendar.deleteItem(items[0]);
            //}
            
            //doList();
        }
    });

    
        
    //var calendar_1 = app.lookup("cal1");
    
    //var dmItem = app.lookup("dmItem");
    //dmItem.clear();
    
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrdListSelectionChange(e){
    var grdList = e.control;
    var data = grdList.getDataRow(grdList.getSelectedRowIndex()).getRowData();
    var dmItem = app.lookup("dmItem");
    dmItem.setValue("HOLIDAY_NAME", data["label"]);
    dmItem.setValue("START_DATE", data["start"]);
    dmItem.setValue("END_DATE", data["end"]);
    dmItem.setValue("PREV_HOLIDAY_NAME", data["labelPrev"]);
    dmItem.setValue("PREV_START_DATE", data["startPrev"]);
    dmItem.setValue("PREV_END_DATE", data["endPrev"]);
}

/*
 * "삭제" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    if (confirm("삭제하시겠습니까?")) {
        
        util.Submit.send(app, "subDelete", function(pbSuccess){
            if(pbSuccess){
                
                var dsList = app.lookup("dsList");
                var grdList = app.lookup("grdList");
                var rowIndex = grdList.getSelectedRowIndex();
                dsList.deleteRow(rowIndex);
                dsList.commit();
                
                util.Msg.alert(app, "삭제되었습니다.");
                
                //var calendar = app.lookup("cal1");
                //var items = calendar.getSelectedItems();
                
                //if (items[0] != null) {
                    //calendar.deleteItem(items[0]);
                //}
                
                //var dmItem = app.lookup("dmItem");
                //dmItem.clear();
    
                //doList();
            }
        });
    }
}
