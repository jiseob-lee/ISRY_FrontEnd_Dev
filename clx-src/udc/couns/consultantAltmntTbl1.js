/************************************************
 * counsWorkSchedule.js
 * Created at 2022. 3. 8. 오후 5:03:27.
 *
 * @author You Minsang
 ************************************************/

//=================================================================================
// [Object Setting]
//=================================================================================

var msStartDayOfWeek = "일";

/**@type cpr.data.DataSet*/
var moDataSet;
var maDay = [{eng: "SUN", kor: "일"},
             {eng: "MON", kor: "월"},
             {eng: "TUE", kor: "화"},
             {eng: "WED", kor: "수"},
             {eng: "THU", kor: "목"},
             {eng: "FRI", kor: "금"},
             {eng: "SAT", kor: "토"}];

/* 데이터 셋 컬럼명*/
var msSeqNo; // 시퀀스 번호
var msConsName; // 상담사 이름
var msYearMonth; // 조회년월
var msInsDate; // 상담년월일
var msStartTime; // 시작시간
var msEndTime; // 종료시간

/* 색상 */
var msHolidayColor = "#ff7272"; // 토,일 날짜 색상

//=================================================================================
// [Function]
//=================================================================================	

/**
 * 캘린더의 날짜 영역에 입력될 컨트롤을 반환한다.
 * @param {Number} pnDate day
 * @param {Array} paRowData 구성정보
 */
function createUdcDay(pnDate, paRowData) {
    
    var vcUdcDay = new udc.couns.counsWorkSchedulerDay("udcDay" + pnDate);
    
    vcUdcDay.date = pnDate;
    vcUdcDay.infoData = paRowData;
    vcUdcDay.colSeqNo = app.getAppProperty("colSeqNo");
    vcUdcDay.colConsName = app.getAppProperty("colConsName");
    vcUdcDay.colDate = app.getAppProperty("colDate");
    vcUdcDay.useHolidayColor = app.getAppProperty("useHolidayColor");
    
    return vcUdcDay;
}

/**
 * 날짜 영역에 들어갈 컴포넌트(counsWorkSchedulerDay)를 삽입한다. 
 * @param {Number} pnStartColIdx 요일 시작 컬럼 index
 * @param {Number} psDate 조회 날짜 데이터
 */
function drawUdcDay(pnStartColIdx, psDate) {
    
    var container = app.getContainer();
    var rowIndex = 1;
    var colIndex = pnStartColIdx;
    
    var vnStartDate = Number(moment(psDate).startOf("month").format("YYYYMMDD"));
    var vnEndDate = Number(moment(psDate).endOf("month").format("YYYYMMDD"));
    
    // 해당월의 첫날부터 마지막일자 적용
    for (var day = vnStartDate; day <= vnEndDate; day++) {
        var vaRowData = moDataSet.findAllRow(msInsDate + "=='" + day + "'");
        
        if (colIndex > 6) {
            rowIndex++;
            colIndex = 0;
        }
        
        var vcUdcDay = createUdcDay(day, vaRowData);
        vcUdcDay["day"] = day;
        vcUdcDay["rowIndex"] = rowIndex;
        vcUdcDay["colIndex"] = colIndex;
        
        container.addChild(vcUdcDay, {
            "rowIndex": rowIndex,
            "colIndex": colIndex
        });
        
        colIndex++;
    }
    
    if (rowIndex < 6) {
        container.getLayout().setRowVisible(6, false);
    } else {
        container.getLayout().setRowVisible(6, true);
    }
}

/**
 * 컴포넌트 이벤트를 연결한다.</br>
 * 1. 컴포넌트 좌측 상단 등록 버튼 이벤트</br>
 * 2. 컴포넌트 우측 상단 날짜 버튼 이벤트</br>
 * 3. 컴포넌트 아이템 클릭 이벤트</br>
 */
function connectUdcDayEvent() {
    
    var container = app.getContainer();
    var layout = container.getLayout();
    
    var vaCtrl = container.getChildren().filter(function(each) {
        return each instanceof cpr.controls.UDCBase;
    });
    
    vaCtrl.forEach(function(each) {
        
        // 등록 버튼 이벤트 
        each.addEventListener("insert", function( /* cpr.events.CAppEvent */ e) {
            
            var event = new cpr.events.CAppEvent("insert-click");
            event.userData = e.userData;
            app.dispatchEvent(event);
        });
        
        // 날짜 버튼 이벤트
        each.addEventListener("day", function( /* cpr.events.CAppEvent */ e) {
            
            var event = new cpr.events.CAppEvent("day-click");
            event.userData = e.userData;
            app.dispatchEvent(event);
        });
        
        // 아이템 버튼 이벤트
        each.addEventListener("item", function( /* cpr.events.CAppEvent */ e) {
            
            var event = new cpr.events.CAppEvent("item-click");
            event.userData = e.userData;
            app.dispatchEvent(event);
        });
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw( /* cpr.events.CUIEvent */ e) {
    
    // 시작시간으로 정렬
    //moDataSet.setSort(msStartTime);
    
    var container = app.getContainer();
    var layout = container.getLayout();
    
    // 기존 내부 컴포넌트 제거
    var vaChildCtrl = container.getChildren().filter(function(each) {
        return each instanceof cpr.controls.UDCBase;
    });
    
    vaChildCtrl.forEach(function(each) {
        each.dispose();
    });
    
    var vnRowCnt = moDataSet.getRowCount();
    if (vnRowCnt === 0) return;
    
    // 캘린더의 시작요일 배열       
    for (var i = 0; i < maDay.length; i++) {
        
        if (maDay[0].kor == msStartDayOfWeek) break;
        var item = maDay.splice(0, 1);
        
        maDay.push(item[0]);
    }
    
    // 요일 시작 컬럼 위치 적용
    var vsDate = moDataSet.getValue(0, msYearMonth) + "01";
    var vsDay = moment(vsDate).locale("en").format("ddd").toUpperCase();
    
    var vnStartColIdx = 0;
    
    for (var i = 0; i < maDay.length; i++) {
        /**@type cpr.controls.CheckBox*/
        var vaHeaderDay = layout.findControls({
            rowIndex: 0,
            colIndex: i
        });
        vaHeaderDay[0].value = maDay[i].kor;
        vaHeaderDay[0].fieldLabel = maDay[i].eng;
        
        if (app.getAppProperty("useHolidayColor")) {
            if (maDay[i].eng == "SUN" || maDay[i].eng == "SAT") {
                vaHeaderDay[0].style.css("color", msHolidayColor);
            }
        }        
        if (maDay[i].eng == vsDay) vnStartColIdx = i;
    }
    
    // 날짜 영역에 들어갈 컴포넌트(counsWorkSchedulerDay)를 삽입한다.
    drawUdcDay(vnStartColIdx, vsDate);
    
    // 컴포넌트 이벤트를 연결한다.
    connectUdcDayEvent();
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    
    if (e.property === "startDayOfWeek") {
        msStartDayOfWeek = e.newValue;
    } else if (e.property === "dataSet") {
        moDataSet = e.newValue;
    } else if (e.property === "colSeqNo") {
        msSeqNo = e.newValue;
    } else if (e.property == "colConsName") {
        msConsName = e.newValue;
    } else if (e.property == "colYearMonth") {
        msYearMonth = e.newValue
    } else if (e.property == "colDate") {
        /**@type Array*/
        var vaColDate = e.newValue.split(",");
        
        // 조회날짜, 시작시간, 종료시간 순서
        msInsDate = vaColDate[0];
        msStartTime = vaColDate[1];
        msEndTime = vaColDate[2];
    }
}