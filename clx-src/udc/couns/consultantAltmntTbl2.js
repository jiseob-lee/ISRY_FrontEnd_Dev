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
var msSeqNo, msConsName, msInsDate, msStartTime, msEndTime;

/* 색상 */
var msHolidayColor = "#ff7272"; // 토,일 날짜 색상
var msItemBackColor = "#C1E0FF"; // item 시간 구분을 위한 배경색상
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
    var grpItem = new cpr.controls.Container("grpItem");
    grpItem.style.css({
        "cursor": "pointer"
    });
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
    (function(container) {
        var outConsNm = new cpr.controls.Output("optConsNm");
        outConsNm.value = "[" + poRowInfo.getValue(msConsName) + "]";
        outConsNm.style.css("color", msConsNmColor);
        container.addChild(outConsNm, {
            "width": "100px",
            "height": "20px"
        });
        var optTime = new cpr.controls.Output("optTime");
        optTime.value = poRowInfo.getValue(msStartTime) + " ~ " + poRowInfo.getValue(msEndTime);
        container.addChild(optTime, {
            "autoSize": "none",
            "width": "250px",
            "height": "20px"
        });
    })(grpItem);
    
    grpItem.addEventListener("click", function(e) {
        
        var event = new cpr.events.CAppEvent("item");
        event.userData = {
            "date": mnDate,
            "seqNo": poRowInfo.getValue(msSeqNo),
            "consNm": poRowInfo.getValue(msConsName),
            "startTime": poRowInfo.getValue(msStartTime),
            "endTime": poRowInfo.getValue(msEndTime)
        }
        app.dispatchEvent(event);
    });
    
    container.addChild(grpItem, {
        "width": "400px",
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
    var vnDay = moment(String(mnDate)).format("D");
    vcOptDay.value = vnDay;
    
    var vsDay = moment(String(mnDate)).locale("en").format("ddd").toUpperCase();
    
    if (app.getAppProperty("useHolidayColor")) {
        if (vsDay == "SUN" || vsDay == "SAT") {
            vcOptDay.style.css("color", msHolidayColor);
        }
    }
    
    var vsBeforeStartTime = maInfoData[0].getValue(msStartTime);
    var vbBackColor = false;
    
    maInfoData.forEach(function(rowData, idx) {
        
        // 컨텐츠 아이템 생성   
        createItem(rowData, vbBackColor);
        
        if (idx + 1 < maInfoData.length) {
            var vsNextStartTime = maInfoData[idx + 1].getValue(msStartTime);
            
            if (vsBeforeStartTime != vsNextStartTime) {
                vsBeforeStartTime = vsNextStartTime;
                
                if (vbBackColor) {
                    vbBackColor = false;
                } else {
                    vbBackColor = true;
                }
            }
        }
    });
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
    } else if (e.property == "colSeqNo") {
        msSeqNo = e.newValue;
    } else if (e.property == "colConsName") {
        msConsName = e.newValue;
    } else if (e.property == "colDate") {
        /**@type Array*/
        var vaColDate = e.newValue.split(",");
        
        // 조회날짜, 시작시간, 종료시간 순서
        msInsDate = vaColDate[0];
        msStartTime = vaColDate[1];
        msEndTime = vaColDate[2];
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