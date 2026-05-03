/************************************************
 * @파일명 : itgcm10041.js
 * @프로그램명 :  
 * @작성자 : Song.Young.Il
 * @작성일자: 2022. 2. 7. 오후 5:46:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-20
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msCrudType = "READ"; // step에 따른 탭 상태
var user_id = util.Auth.getUserInfo(app, "USER_ID");

var mnCalHeight = 400; // 플로팅 캘린더 높이
var mnCalWidth  = 400; // 플로팅 캘린더 너비

var grpChangYN = false; // 일자 변경 여부
var mdfcnButton = ""    // 수정 권한
//=================================================================================
// [Function]
//================================================================================= 
/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e) {
    if (e.property == "type") {
        if (e.newValue == "READ") {
            setDtlCrud("READ");
        } else if (e.newValue == "CREATE") {
            setDtlCrud("CREATE");
        }
    } else if (e.property == "data") {
        var dmDetail = app.lookup("dmDetail");
        dmDetail.build(e.newValue);
        var srvcPvsnNo = dmDetail.getValue("SRVC_PVSN_NO");
        var resrceNo = dmDetail.getValue("RESRCE_NO");
        var pvsnWhda = dmDetail.getValue("SRVC_PVSN_WHDA_YN");
        var dmParam = app.lookup("dmParam");
        dmParam.setValue("SRVC_PVSN_NO", srvcPvsnNo);
        dmParam.setValue("RESRCE_NO", resrceNo);
        dmParam.setValue("UNT_TASKWK_SE_CD", "U03");
        dmParam.setValue("SRVC_PVSN_WHDA_YN", pvsnWhda);
        
        //조회 서브미션 호출
        util.Submit.send(app, "subDetail", function(pbSuccess) { // 실행 상세 조회
            if (pbSuccess) {
                dmDetail.build(app.lookup("dsDetail").getRowData(0));
                if(dmDetail.getValue("SRVC_PVSN_WHDA_YN") == "N"){
                    app.lookup("sipb1").visible = true;
                } else {
                    app.lookup("sipb1").visible = false;
                    app.lookup("sipb1").value = "";
                }
                // 첨부파일
                var atfino = dmDetail.getValue("ATFINO");
                var cmnsinglefileview2 = app.lookup("cmnsinglefileupload");
                cmnsinglefileview2.setAppProperty("atfino", atfino);
                cmnsinglefileview2.setAppProperty("atcmflClNm", "0");
                cmnsinglefileview2.callAppMethod("getFiles");
                
                util.Submit.send(app, "subList", function(pbSuccess) { // 대상자 목록 조회
                    if (pbSuccess) {
                        util.Submit.send(app, "subDayList", function(pbSuccess) { // 서비스 제공 일자 조회
                            if (pbSuccess) {
                                columnAdd();
                            }
                        });
                        
                    }
                });
            }
        });
    }
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setDtlCrud(psType) {
    
    if (psType == "READ") {
        msCrudType = "READ";
    } else {
        if (psType == "CREATE") {
            app.lookup("dmParam").clear();
            msCrudType = "CREATE";
        } else if (psType == "UPDATE") {
            msCrudType = "UPDATE";
        }
    }
    util.Control.redraw(app, "grpData");
    util.Control.redraw(app, "grpList");
}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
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
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    //	// 화면 구성시 필요한 데이터 조회
    //	util.Submit.send(app, "subOnload", function(pbSuccess){
    //		if(pbSuccess){
    //			
    //		}
    //	});
    mdfcnButton = app.getAppProperty("mdfcnButton");
    if(mdfcnButton != "Y"){
        util.Control.setVisible( app, false, ["btnSave", "btnSave2"] );
    }
}

/*
 * "개인정보" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e) {
    var btn3 = e.control;
    util.openMainMenu(app, "app/itgcms/sysmgmt/05_user/PersonalInfoManage", "개인정보관리", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE"
            });
        }
    });
}

/*
 * "원스크린" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e) {
    var btn2 = e.control;
        var selIdx = app.lookup("grdList").getSelectedRowIndex();
    if(selIdx < 0) {
        util.Msg.alert(app, "대상자를 선택해주세요.");
        return false;
    }

    var sendValue = {"TRPR_INFO_NO" : util.Grid.getCellValue(app, "grdList", "TRPR_INFO_NO", selIdx)};

    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_008", "원스크린", 1200, 760, function() {}, sendValue);
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnSave = e.control;
    if(grpChangYN){
        util.Msg.alert(app, "INF-M000", "기간 선택의 '일자 저장'을 하셔야 합니다!");
    } else {
        util.Msg.confirm(app, "CRM-M001", null, function(){
            // 저장 하시겠습니까?
            doSave();       // 상세저장
        }, function(){
            
        }, "저장확인");        
    }
}

/**
 * 상세 데이터 저장
 */
function doSave() {
    var dsServiceChek = app.lookup("dsServiceChek");
    //dsServiceChek 모든 데이터 지움
    dsServiceChek.clearData();
    var caseList = app.lookup("caseList");
    var colNames = caseList.getColumnNames();
    for(var i = 0; i < caseList.getRowCount(); i++){
        for(var j = 0; j < colNames.length; j++){
            var colName = colNames[j];
            if(caseList.getValue(i, colName) == "Y" && colName.substr(0,3) == "col" ){
                var srvcPvsnNo = caseList.getValue(i, "SRVC_PVSN_NO"); // 서비스제공번호
                var caseMngNo = caseList.getValue(i, "CASE_MNG_NO"); // 사례관리번호
                var caseMngOdrno = caseList.getValue(i, "CASE_MNG_ODRNO"); // 사례관리차수
                var resrceNo = caseList.getValue(i, "RESRCE_NO"); // 사례관리차수
                var useYmd = colName.replace("col", ""); // 사용일자
                var data = {"SRVC_PVSN_NO":srvcPvsnNo, "CASE_MNG_NO":caseMngNo, "CASE_MNG_ODRNO":caseMngOdrno,"RESRCE_NO":resrceNo, "USE_YMD":useYmd, "USE_YN":"Y", "CNSLTNT_ID":user_id};
                dsServiceChek.addRowData(data);
            }
        }
    }
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.alert(app, "INF-M000", "저장 되었습니다!");
        } else {
            util.Msg.alert(app, "INF-M000", "저장 실패!",null, "미선택");
        }
    });
}

/*
 * 서치 인풋에서 dblclick 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 더블 클릭할 때 발생하는 이벤트.
 */
function onSipb1Dblclick(e) {
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb10 = app.lookup("cmb10");
    var cmb10Value = cmb10.value;
    
    if (cmb10Value == "04") {
        var selIdx = app.lookup("grdList").getSelectedRow();
        var vnRowData = selIdx.getRowData();
        util.Dialog.open(app, "app/exam/demo/ijuMng/ijuMngAttendancePop2", "출석현황 팝업", 840, 340, function() {}, {
            data: vnRowData
            
        });
    }
    
}

function columnAdd() {
    var caseList = app.lookup("caseList");
    // 동적으로 생성한 체크박스 그리드에서 삭제(그리드 초기화)
    app.lookup("grdList").resetGrid();
   
    // 동적으로 생성한 데이터 셋 삭제
    for(var i = 0; i < caseList.getColumnNames().length; i++){
        if(caseList.getColumnNames()[i].substr(0,3) == "col"){
            caseList.deleteColumn(caseList.getColumnNames()[i]);
        }
    }
    
    var dsDays = app.lookup("dsDays");
    var dsDaysLen = dsDays.getRowCount();
    if(dsDaysLen == 0){ // 기존에 저장된 자원제공일자가 없음
        var dmDetail = app.lookup("dmDetail");
        var strYmd = dmDetail.getValue("SRVC_PVSN_BGNG_YMD");
        var endYmd = dmDetail.getValue("SRVC_PVSN_END_YMD");
        var relSrtMonth = strYmd.substr(4, 2); // 받아온 시작일자의 실제 월
        var relEndMonth = endYmd.substr(4, 2); // 받아온 종료일자의 실제 월
        var sysSrtMonth = relSrtMonth - 1; // 시작일자의 시스템 월(날짜 계산이 필요하기에 시스템 월이 필요)
        var sysEndMonth = relEndMonth - 1; // 종료일자의 시스템 월(날짜 계산이 필요하기에 시스템 월이 필요)
        
        var strDate = new Date(strYmd.substr(0, 4), sysSrtMonth, strYmd.substr(6, 2));
        var endDate = new Date(endYmd.substr(0, 4), sysEndMonth, endYmd.substr(6, 2));
        while (strDate <= endDate) {
            var month = strDate.getMonth() + 1;
            var day = strDate.getDate();
            var monthDay = month + "/" + day; // header에 표시될 내용
            grdColumnAdd(monthDay, strDate);
            strDate.setDate(strDate.getDate() + 1);
        }
    } else {  // 기존에 저장된 자원제공일자가 있음
        var rdb1 = app.lookup("rdb1");
        var dateList = "";
        var dsDays = app.lookup("dsDays");
        for(var i = 0; i < dsDays.getRowCount(); i++){
            var dsDaysRowData = dsDays.getRowData(i);
            if(dateList == ""){
                dateList = dsDaysRowData.USE_YMD;    
            } else {
                dateList = dateList + "," +dsDaysRowData.USE_YMD;    
            }
        }
        app.lookup("sipb1").value = dateList;
        saveGrid("onload");
    }
    
}

function grdColumnAdd(header, date) {
    var year = date.getFullYear();
    var month = new String(date.getMonth()+1);
    var day = new String(date.getDate());
    if(month.length == 1){
        month = "0" + month;
    }
    if(day.length == 1){
        day = "0" + day;
    }
    var strDay = year + month + day;
    var grdList = app.lookup("grdList");
    var dataSet = grdList.dataSet;
    
    var grdCellInd = grdList.header.getCellIndices();
    var grdColCnt = grdCellInd.length;
    
    dataSet.addColumn(new cpr.data.header.DataHeader("col" + strDay));
    
    grdList.addColumn({
        columnLayout: [{
            width: "100px"
        }],
        header: [{
            constraint: {
                rowIndex: 0,
                colIndex: grdColCnt,
                colSpan: 1,
                rowSpan: 1
            },
            configurator: function(configurator) {
                                   
                configurator.control = (function() {
                    var checkBox_1 = new cpr.controls.CheckBox("");
                    checkBox_1.userAttr("colIdx", String(grdColCnt));
                    checkBox_1.text = header;
                    checkBox_1.iconAlign = "right";
                    checkBox_1.trueValue = "Y";
                    checkBox_1.falseValue = "N";
                    checkBox_1.style.css({
                        "text-align": "center"
                    });                   
                    checkBox_1.addEventListener("value-change", 
                        function onCbx1ValueChange(e){
                            /** 
                             * @type cpr.controls.CheckBox
                             */
                            var cbxHeader = e.control;
                            var colIdx = Number(cbxHeader.userAttr("colIdx"));
                            var vcGrdList = app.lookup("grdList");
                            var vnRowCnt = vcGrdList.getRowCount();
                            
                            for(var i=0; i < vnRowCnt; i++){
                                app.lookup("grdList").setCellValue(i, colIdx, cbxHeader.value);
                            }                            
                        }
                    );
                    return checkBox_1;
                })();                
            }
        }],
        detail: [{
            constraint: {
                rowIndex: 0,
                colIndex: grdColCnt
            },
            configurator: function(cell) {
                cell.columnName = "col" + strDay;
                cell.control = (function() {
                    var checkBox_1 = new cpr.controls.CheckBox("");
                    checkBox_1.trueValue = "Y";
                    checkBox_1.falseValue = "N";
                    checkBox_1.style.css({
                        "text-align": "center"
                    });
                    checkBox_1.bind("value").toDataColumn("col" + strDay);
                    checkBox_1.addEventListener("value-change", 
                        function onCbx1ValueChange(e){
                            /** 
                             * @type cpr.controls.CheckBox
                             */
                            var cbx1 = e.control;
                            var grdList = app.lookup("grdList");
                            var rowIdx = grdList.getSelectedRowIndex();
                        }
                    );
                    return checkBox_1;
                })();
                cell.controlConstraint = {};
            }
        }]
        
    });
}

function setChk(){
    
    var caseList = app.lookup("caseList");
    var dsServiceChek = app.lookup("dsServiceChek");
    var caseMngNo = ""; // 사례관리번호
    var caseMngOdrno = ""; // 사례관리차수
    if(dsServiceChek.getRowCount() > 0){
        for(var i = 0; i < caseList.getRowCount(); i++){
            var rowData = caseList.getRowData(i);
            caseMngNo = rowData.CASE_MNG_NO;
            caseMngOdrno = rowData.CASE_MNG_ODRNO;
            for(var j = 0; j < dsServiceChek.getRowCount(); j++){
                var rowData2 = dsServiceChek.getRowData(j);
                if(caseMngNo == rowData2.CASE_MNG_NO && caseMngOdrno == rowData2.CASE_MNG_ODRNO){
                    caseList.setValue(i, "col"+rowData2.USE_YMD, "Y");                    
                }
            }
        }
    }
    
    app.lookup("caseList").setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
    app.lookup("dsDays").setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
    util.Control.redraw(app, "grdList");
}


/**
 * 플로팅 위치 계산
 */
function calcFloatPort() {
    
    //캘린더가 float되어야 할 위치를 계산
    var voRootContainer = app.getRootAppInstance().getContainer();
    var voViewPort = voRootContainer.getViewPortRect();
    var vcSipb = app.lookup("sipb1");
    var voOffset = vcSipb.getActualRect();    
        
    //아래에 float시킬지 여부
    var vbIsBottomFloat = true;
    var vbIsLeftFloat = true;
    var voFloatPort = {
        top: "0px",
        left: "0px"
    }
    
    //캘린더가 아래에 위치해야하는지 여부   
    vbIsBottomFloat = voOffset.top + voOffset.height + mnCalHeight > voViewPort.height ? (voOffset.top - mnCalHeight < 0 ? true : false) : true;
    voFloatPort.top = vbIsBottomFloat ? voOffset.top + voOffset.height + "px" : voOffset.top - mnCalHeight + "px";
    
    //캘린더가 왼쪽에 위치해야 하는지 여부
    vbIsLeftFloat = voOffset.left + mnCalWidth > voViewPort.width ? (voOffset.right - mnCalWidth < 0 ? true : false) : true;
    voFloatPort.left = vbIsLeftFloat ? voOffset.left + "px" : voOffset.right - mnCalWidth + "px";
    
    return voFloatPort;
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e) {
    var rdb1 = e.control;
    var vcSipb1 = app.lookup("sipb1");
    grpChangYN = true;
    if (rdb1.value == "Y") { // 전일
        vcSipb1.visible = false;
        //vcSipb1.value = ""
    } else { // 일자 선택
        vcSipb1.visible = true;
    }
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click2(e) {
    var sipb1 = e.control;
    
    var voOffset = sipb1.getActualRect();
    var voFloatPort = calcFloatPort(); // 플로팅될 위치를 계산합니다.
    
    // 플로팅 시킬 캘린더 컨트롤을 생성합니다.    
    var vcCal = new cpr.controls.Calendar("cal");
    vcCal.selectionType = "multiple"; // 다중선택
    
    // blur 이벤트에서 컨트롤 삭제
    vcCal.addEventListener("blur", onCalBlur);
    // date-click 이벤트에서 서치인풋에 value 추가
    vcCal.addEventListener("date-click", onCalDateClick);
    
    // 플로팅될 캘린더의 스타일 적용    
    vcCal.style.css({
        "position": "absolute",
        "top": voFloatPort.top,
        "left": voFloatPort.left,
        "width": mnCalWidth + "px",
        "height": mnCalHeight + "px"
    });
    
    // 캘린더 데이터 셋팅
    if(!ValueUtil.isNull(sipb1.value)){
        // 기존에 선택된 데이터가 있으면 캘린더에 values 적용
        var vaValues = sipb1.value.split(",");
        vcCal.values = vaValues;
    } else {
        vcCal.values = [];
    }
    
    // 캘린더 min, max Date 설정
    var vcRangePicker = app.lookup("dmDetail");
    var vsStartDate = vcRangePicker.getValue("SRVC_PVSN_BGNG_YMD");
    var vsEndDate = vcRangePicker.getValue("SRVC_PVSN_END_YMD");
   
    if(!ValueUtil.isNull(vsStartDate)) vcCal.minDate = moment(vsStartDate).toDate();
    if(!ValueUtil.isNull(vsEndDate)) vcCal.maxDate = moment(vsEndDate).toDate();
            
    // 캘린더를 플로팅 시킨다
    app.getRootAppInstance().floatControl(vcCal);
    vcCal.visible = true; 
    vcCal.focus(); // 플로팅된 캘린더로 포커스 이동(추후 blur 처리를 통한 visible 처리)
}


/*
 * 캘린더에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onCalBlur(e){
    /**@type cpr.controls.Calendar*/
    var cal1 = e.control;
                
    //캘린더 컨트롤 제거 
    cal1.dispose();
}

/*
 * 캘린더에서 date-click 이벤트 발생 시 호출.
 * Calendar의 날짜를 클릭 했을때 발생하는 이벤트.
 */
function onCalDateClick(e){
    var cal1 = e.control;
    
    var vaValues = cal1.values;    
    if(vaValues.length == 0) return;
    
    var vcSipb = app.lookup("sipb1");  
    vcSipb.value = vaValues.toString();
}


/*
 * "일자 저장" 버튼(btnSave2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSave2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnSave2 = e.control;
    var rdb1 = app.lookup("rdb1").value;
    var sipb1 = app.lookup("sipb1").value;
    
    if (rdb1 != "N" && rdb1 != "Y") {
        util.Msg.alert(app, "기간을 선택해주시기 바랍니다.");
        return;
    }
    
    if (rdb1 == "N" && sipb1 == "") {
        util.Msg.alert(app, "INF-M000", "선택된 일자가 없습니다!");
    } else {
        util.Msg.confirm(app, "CRM-M001", null, function(){
            // 저장 하시겠습니까?
            grpChangYN = false;
            delGrid();      // 그리드, 데이터셋에 동적 생성한 데이터 삭제 
            doSaveDays();   // 일자 저장
        }, function(){
            
        }, "저장확인");
    }
}

/*
 * "일자 저장" 버튼(btnSave2)에서 click 이벤트 발생 시 호출.
 * 그리드, 데이터셋에 동적 생성한 데이터 삭제 
 */
function delGrid(){
    var caseList = app.lookup("caseList");
    // 동적으로 생성한 체크박스 그리드에서 삭제(그리드 초기화)
    app.lookup("grdList").resetGrid();
   
    // 동적으로 생성한 데이터셋 삭제
    for(var i = 0; i < caseList.getColumnNames().length; i++){
        if(caseList.getColumnNames()[i].substr(0,3) == "col"){
            caseList.deleteColumn(caseList.getColumnNames()[i]);
        }
    }
}

function doSaveDays(){
    saveGrid("save");
}

function saveGrid(gubn){
    var rdb1 = app.lookup("rdb1");
    var dmDetail = app.lookup("dmDetail");
    var dsDays = app.lookup("dsDays");
    var srvcPvsnNo = dmDetail.getValue("SRVC_PVSN_NO"); // 서비스제공번호
    var resrceNo = dmDetail.getValue("RESRCE_NO"); // 자원번호
    dsDays.clearData();
    if(rdb1.value == "Y"){ // 전일
        var strYmd = dmDetail.getValue("SRVC_PVSN_BGNG_YMD");
        var endYmd = dmDetail.getValue("SRVC_PVSN_END_YMD");;
        var relSrtMonth = strYmd.substr(4, 2); // 받아온 시작일자의 실제 월
        var relEndMonth = endYmd.substr(4, 2); // 받아온 종료일자의 실제 월
        var sysSrtMonth = relSrtMonth - 1; // 시작일자의 시스템 월(날짜 계산이 필요하기에 시스템 월이 필요)
        var sysEndMonth = relEndMonth - 1; // 종료일자의 시스템 월(날짜 계산이 필요하기에 시스템 월이 필요)
        
        var strDate = new Date(strYmd.substr(0, 4), sysSrtMonth, strYmd.substr(6, 2));
        var endDate = new Date(endYmd.substr(0, 4), sysEndMonth, endYmd.substr(6, 2));
        var tempChang = grpChangYN; // grpChangYN 값을 temp에 담는다 
        app.lookup("sipb1").value = ""; // chang이벤트가 발생한다
        grpChangYN = tempChang; // chang이벤트 전의 grpChangYN값으로 복귀
        while (strDate <= endDate) {
            var month = strDate.getMonth() + 1;
            var day = strDate.getDate();
            var monthDay = month + "/" + day; // header에 표시될 내용
            grdColumnAdd(monthDay, strDate);
            
            var year = strDate.getFullYear();
            var month = new String(strDate.getMonth()+1);
            var strDay = new String(strDate.getDate());
            if(month.length == 1){
                month = "0" + month;
            }
            if(strDay.length == 1){
                day = "0" + day;
            }
            var saveDay = year+month+day;
            var addData = {"SRVC_PVSN_NO":srvcPvsnNo,"RESRCE_NO":resrceNo, "USE_YMD":saveDay, "CNSLTNT_ID":user_id};
            dsDays.addRowData(addData);
            strDate.setDate(strDate.getDate() + 1);
            
        }
    } else { // 일자선택
        var sipb1 = app.lookup("sipb1");
        var days = sipb1.value.split(",");
        for(var i = 0; i < days.length; i++){
            var month = days[i].substr(4, 2);
            var strDay = days[i].substr(6, 2);
            var sysSrtMonth;
            if(month.substr(0, 1) == "0"){
                month = month.substr(1, 1); // 07 => 7
            }
            sysSrtMonth = month -1;
            if(strDay.substr(0, 1) == "0"){
                strDay = strDay.substr(1, 1); // 07 => 7
            }
            var monthDay = month + "/" + strDay; // header에 표시될 내용
            var strDate = new Date(days[i].substr(0, 4), sysSrtMonth, strDay);
            grdColumnAdd(monthDay, strDate);
            var addData = {"SRVC_PVSN_NO":srvcPvsnNo,"RESRCE_NO":resrceNo, "USE_YMD":days[i], "CNSLTNT_ID":user_id};
            dsDays.addRowData(addData);
        }
    }
    
    if(gubn == "save"){
        // 저장 서브미션 호출
        app.lookup("dmParam").setValue("SRVC_PVSN_WHDA_YN", rdb1.value);
        util.Submit.send(app, "subDaySave", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.alert(app, "INF-M000", "저장 되었습니다!");
                // 일자 선택이 초기화 안됨. 강제 선택 해제
                var dsCaseList = app.lookup("caseList");
                for(var i = 0; i < dsCaseList.getRowCount(); i++){
                    for(var j = 0; j < dsCaseList.getColumnCount(); j++){
                        if(dsCaseList.getColumnNames()[j].substr(0,3) == "col"){
                            dsCaseList.setValue(i, dsCaseList.getColumnNames()[j], "");
                        }
                    }
                }
                
            } else {
                util.Msg.alert(app, "INF-M000", "저장 실패!",null, "미선택");
            }
        });
    } else {
        util.Submit.send(app, "subChkList", function(pbSuccess) {
            if (pbSuccess) {
                setChk();
                grpChangYN = false;
            }
        });
    }
    
}

/*
 * 서치 인풋에서 value-change 이벤트 발생 시 호출.
 * SearchInput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onSipb1ValueChange(/* cpr.events.CValueChangeEvent */ e){
    /** 
     * @type cpr.controls.SearchInput
     */
    var sipb1 = e.control;
    grpChangYN = true;
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    /** @type cpr.controls.MDIFolder */
    var mdiCn = app.getRootAppInstance().lookup("mdiCn");
    var appId = app.id;
    if (appId.indexOf("$") > -1) {
        appId = appId.substring(0, appId.lastIndexOf("$"));
    }
    var vcFindItem = mdiCn.findItemWithAppID(appId);
    mdiCn.close(vcFindItem);
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx1ValueChange(e){
    var cbx1 = e.control;
    var checkVal = cbx1.value;
    var grdList = app.lookup("grdList");
    var caseList = app.lookup("caseList");
    var nRow = grdList.getSelectedRowIndex();
    var colNames = caseList.getColumnNames();
    var chkValue = "";
    if(checkVal){
        chkValue = "Y";
    }
    for(var i = 0;  i < colNames.length; i++){
        if(colNames[i].indexOf("col") > -1){
            caseList.setValue(nRow, colNames[i], chkValue)
        }
    }
    util.Control.redraw(app, "grdList");
}
