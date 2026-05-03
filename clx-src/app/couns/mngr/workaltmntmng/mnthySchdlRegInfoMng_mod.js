/************************************************
 * @파일명 : mnthySchdlRegInfoMng_mod.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 24. 오전 11:28:26
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var COMBOBOX_CNT = 10;

var moStrDate = moment().hour(00).minute(00).second(00);
var moEndDate = moment().hour(00).minute(00).second(00);

var moBeforeStrDate = moment().hour(00).minute(00).second(00);
var moBeforeEndDate = moment().hour(00).minute(00).second(00);


var vnTotalTime = 0;

var moDate = {};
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
	
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            //doList("save");
            app.close();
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
    console.log(voInitValue);
    
//    var dsList = app.lookup('dsList');
    var dsInqMonthTime = app.lookup("dsMonthWorkTime");
    
    
//    for(var i = 0 ; i<COMBOBOX_CNT ; i++){
//    	var row = dsList.insertRow(i);
//    }
    
//    app.lookup("comFormTitle1").title = e.row.getValue("SE_NM");        opt2
//    comFormTitle1
    
    if(voInitValue){
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
//        var data = voInitValue.data;
//        var arrTimes = [];
//        var arrBizPlanMngNo = [];
//        var arrMbrNocs = [];
//        
//        for(var i in data){
//        	if(data[i].slice(-1)=='t'){
//        		arrTimes.push(data[i].substr(0,data[i].length-1));
//        	}else if(data[i].slice(-1)=='b'){
//        		arrBizPlanMngNo.push(data[i].substr(0,data[i].length-1));
//        	}else if(data[i].slice(-1)=='m'){
//        		arrMbrNocs.push(data[i].substr(0,data[i].length-1));
//        	}
//        }
//        
//       	//debugger;
//       	var timesLen = arrTimes.length;
//       	var bizLen = arrBizPlanMngNo.length;
//       	var mbrLen = arrMbrNocs.length; 
//        if(timesLen == bizLen){
//        	if(bizLen == mbrLen){
//        		
//	        	for(var j=0 ; j < arrBizPlanMngNo.length; j++){
//	        		var tempTimeSE = arrTimes[j].substr(0,arrTimes[j].length-1);
//	        		var tempTimeSt = tempTimeSE.split("~")[0].trim();
//	        		var tempTimeEd = tempTimeSE.split("~")[1].trim();
//	        		console.log(tempTimeSE);
//	        		console.log(tempTimeSt);
//	        		console.log(tempTimeEd);
//	        		dsList.setValue(j, 'BGNG_HR', tempTimeSt);
//	        		dsList.setValue(j, 'END_HR', tempTimeEd);
//	        		
//	        		dsList.setValue(j, 'BIZ_PLAN_MNG_NO', arrBizPlanMngNo[j].substr(0,arrBizPlanMngNo[j].length-1));
//	        		dsList.setValue(j, 'MBR_NOCS', arrMbrNocs[j].substr(0,arrMbrNocs[j].length-1));
//	        		
//	        		app.lookup('cmbST'+(j+1)).value = tempTimeSt.split(":")[0].trim();
//	        		app.lookup('cmbSM'+(j+1)).value = tempTimeSt.split(":")[1].trim();
//	        		app.lookup('cmbET'+(j+1)).value = tempTimeEd.split(":")[0].trim();
//	        		app.lookup('cmbEM'+(j+1)).value = tempTimeEd.split(":")[1].trim();
//    				app.lookup('ipb'+(j+1)).value = dsList.getValue(j, 'MBR_NOCS');
//    				
//	        	}
//	        	//util.Control.redraw(app, "grpData");
//        	}
//        }
        app.lookup('dmSearch').setValue("DEPT_CD", voInitValue.deptCd);
        app.lookup('dmSearch').setValue("YEAR_MONTH", voInitValue.yearMonth);
        
        app.lookup("comGridTitle1").title = voInitValue.yearMonth.substr(4,2) + "월 근무시간";
        app.lookup("comFormTitle1").title = voInitValue.yearMonth.substr(4,2) + "월 근무시간";
        
        util.Submit.send(app, "subOnload", function(pbSuccess){
	        if(pbSuccess){
	            //alert(app.lookup('dsListBoard').getValue(0, 'NTABRD_ASGN_NOCS'));
	            //alert(app.lookup('dsListBoard').getValue(0, 'CMNT_ASGN_NOCS'));
	            var dsMonthWorkTimeList = app.lookup("dsMonthWorkTime").getRowDataRanged();
	            dsMonthWorkTimeList.some(function(row, idx){
	                
	                var vsTotHr = row.TOT_HR;
                    var vsStrTime = row.BGNG_HR;
                    var vsStrMin = row.BGNG_MIN;
                    var vsEndTime = row.END_HR;
                    var vsEndMin = row.END_MIN;
                    
                    if (vsTotHr == null || vsTotHr == "") {
                        
                        console.log("TOT_HR 값이 NULL");
                        
                        if (vsStrTime != null && vsStrTime != "") {
                            moDate["strTime"] = vsStrTime;
                            moBeforeStrDate = moBeforeStrDate.hour(vsStrTime);
                            moStrDate = moStrDate.hour(vsStrTime);
                        }
                        
                        if (vsStrMin != null && vsStrMin != "") {
                            moDate["strMin"] = vsStrMin;
                            moBeforeStrDate = moBeforeStrDate.minute(vsStrMin);
                            moStrDate = moStrDate.minute(vsStrMin);
                        }
                        
                        if (vsEndTime != null && vsEndTime != "") {
                            
                            moDate["endTime"] = vsEndTime;
                            moBeforeEndDate = moBeforeEndDate.hour(vsEndTime);
                            moEndDate = moEndDate.hour(vsEndTime);
                            
                            // 시작시간과 종료시간을 비교하는 로직에 의해 생긴 문제(시작시간 = 20:30 / 종료시간 = 00:30을 선택할 경우 함수 beforeCheckTime에서 return false가 떨어진다.) 해결 로직
                            if (moBeforeStrDate.format("HH") >= "20" && moBeforeEndDate.format("HH") <= "06") {
                                
                                if (moBeforeStrDate.format("YYYYMMDD") == moBeforeEndDate.format("YYYYMMDD")) {
                            
                                    moBeforeEndDate.add(1, "day");
                                    moEndDate.add(1, "day");
                                    console.log("변경 후 : " + moBeforeEndDate.format("YYYYMMDDHHmm"));
                                    
                                } 
                                
                            } else {
                                
                                if (moBeforeStrDate.format("YYYYMMDD") < moBeforeEndDate.format("YYYYMMDD")) {
                                    moBeforeEndDate.add(-1, "day");
                                    moEndDate.add(-1, "day");
                                    console.log("변경 후 : " + moBeforeEndDate.format("YYYYMMDDHHmm"));
                                }
                                
                            }
                            
                        }
                        
                        if (vsEndMin != null && vsEndMin != "") {
                            moDate["endMin"] = vsEndMin;
                            moBeforeEndDate = moBeforeEndDate.minute(vsEndMin);
                            moEndDate = moEndDate.minute(vsEndMin);
                        }
                        
                        checkTime();
                        dsInqMonthTime.setValue(idx, "TOT_HR", vnTotalTime);
                        dsInqMonthTime.setRowState(idx, cpr.data.tabledata.RowState.UNCHANGED);
                        
                        return ;
                        
                    } else {
                        
                        console.log("TOT_HR 값이 NULL이 아니다");
                        return;
                        
                    }
                    
	            });
	            
//	            var dsListBoard = app.lookup('dsListBoard');
//	            app.lookup('dmSearch').setValue("NTABRD_ASGN_NOCS", dsListBoard.getValue(0, 'NTABRD_ASGN_NOCS'));
//		        app.lookup('dmSearch').setValue("CMNT_ASGN_NOCS", dsListBoard.getValue(0, 'CMNT_ASGN_NOCS'));
		        
		        util.Control.redraw(app, "grpData");
	        }
	        
    	});
        
    }
    
}



/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlClose = e.control;
    
    app.close();
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
	var btn3 = e.control;
	
    var dsInputMonthTime = app.lookup("dsMonthWorkTime");
    var dmInputAsgnNocs = app.lookup("dmSearch");
    
    var preNtabrdAsgnNocs = dmInputAsgnNocs.getOriginalValue("NTABRD_ASGN_NOCS");
    var currNtabrdAsgnNocs = dmInputAsgnNocs.getValue("NTABRD_ASGN_NOCS");
    var preCmntAsgnNocs = dmInputAsgnNocs.getOriginalValue("CMNT_ASGN_NOCS");
    var currCmntAsgnNocs = dmInputAsgnNocs.getValue("CMNT_ASGN_NOCS");
    
    console.log(dsInputMonthTime.getRowCount());
    console.log("변경전 게시판 할당 ::: " + preNtabrdAsgnNocs + " / 변경전 댓글 할당 ::: " + preCmntAsgnNocs);
    console.log("변경후 게시판 할당 ::: " + currNtabrdAsgnNocs + " / 변경후 댓글 할당 ::: " + currCmntAsgnNocs);
    
    var insRows = dsInputMonthTime.getRowStatedCount(cpr.data.tabledata.RowState.INSERTED);
    var updRows = dsInputMonthTime.getRowStatedCount(cpr.data.tabledata.RowState.UPDATED);
    var delRows = dsInputMonthTime.getRowStatedCount(cpr.data.tabledata.RowState.DELETED);
    
    // 1. 그리드(근무시간) & 넘버 에디터(게시판 및 댓글 할당)에 변경된 사항이 있는지 확인    
    if (dsInputMonthTime.isModified() || (preNtabrdAsgnNocs != currNtabrdAsgnNocs) || (preCmntAsgnNocs != currCmntAsgnNocs)) {
        console.log("변경사항 O");
        // 삭제된 행을 제외한 새로 추가된 행 or 수정된 행이 있는지 여부 판단
        console.log("inserted row ::: " + dsInputMonthTime.getRowStatedCount(cpr.data.tabledata.RowState.INSERTED));
        console.log("updated row ::: " + dsInputMonthTime.getRowStatedCount(cpr.data.tabledata.RowState.UPDATED));
        console.log("deleted row ::: " + dsInputMonthTime.getRowStatedCount(cpr.data.tabledata.RowState.DELETED));
        
        // 2. 변경된 사항이 삭제 처리만 존재하는지 확인
        if (insRows == 0 && updRows == 0 && delRows == dsInputMonthTime.getRowCount()) {
            
            util.Msg.alert(app, "전체 삭제의 경우 월별 일정등록정보 관리 목록 화면에서\n'전체삭제'버튼을 이용해주세요.", null, function(){
                dsInputMonthTime.revert();
            }, "안내");
            
        } else {
            
            // 3. 저장할 데이터가 존재하는지 확인
            if (dsInputMonthTime.getRowCount() == 0) {
                    
                    util.Msg.alert(app, "입력된 시간대가 없습니다.\n시간대를 입력해주세요.", null, null, "안내");
                    return false;
                    
            } else {
                
                var timeVldResult = false;
                var arr = [];
                // 4. 입력한 시간대별 미입력 항목 존재 확인
                dsInputMonthTime.getRowDataRanged().every(function(row, idx){
                    console.log(row);
                    if ((row.BGNG_HR != null && row.BGNG_HR != "") && (row.BGNG_MIN != null && row.BGNG_MIN != "") && (row.END_HR != null && row.END_HR != "") 
                           && (row.END_MIN != null && row.END_MIN != "") && (row.MBR_NOCS != null && row.MBR_NOCS != "")) {
                               
                        // 5. 입력한 시작시간과 종료시간의 차이가 4시간 이상인지 확인
                        if (row.TOT_HR >= 240) {
                            console.log(row.TOT_HR + " ::: 240 이상");
                            console.log("(row.BGNG_HR + row.BGNG_MIN) ::: " + (row.BGNG_HR + row.BGNG_MIN));
                            console.log("(row.END_HR + row.END_MIN) ::: " + (row.END_HR + row.END_MIN));
                            
                            // 6. 중복되는 시간대가 입력됬는지 확인
                            for (var i in arr) {
                                var chkValStart = arr[i].split(',')[0];
                                var chkValEnd = arr[i].split(',')[1] ;
                                
                                if ((row.BGNG_HR + row.BGNG_MIN) == chkValStart) {
                                    util.Msg.alert(app, "시작시간이 같은 시간대가 존재합니다.", null, null, "안내");
                                    timeVldResult = false;
                                    return false;
                                }
                                
                                if ((row.END_HR + row.END_MIN) == chkValEnd) {
                                    util.Msg.alert(app, "종료시간이 같은 시간대가 존재합니다.", null, null, "안내");
                                    timeVldResult = false;
                                    return false;
                                }
                                
                            }
                            arr.push((row.BGNG_HR + row.BGNG_MIN) + "," + (row.END_HR + row.END_MIN));
                            timeVldResult = true;
                            return true;
                        } else {
        //                    console.log(row.TOT_HR + " ::: 240 미만");
                            util.Msg.alert(app, "4시간 미만인 근무시간이 존재합니다.", null, null, "안내");
                            timeVldResult = false;
                            return false;
                        }
                        
                    } else {
                        
                        util.Msg.alert(app, "미입력 항목이 있습니다.", null, null, "안내");
                        timeVldResult = false;
                        return false;
                        
                    }
                });
                
                // 7. 게시판&댓글 할당 입력 확인
                // var dmSearch = app.lookup("dmSearch");
                // var boardAsgnVal = dmSearch.getValue("NTABRD_ASGN_NOCS");
                // var cmntAsgnVal = dmSearch.getValue("CMNT_ASGN_NOCS");
                // console.log("게시판할당 ::: " + boardAsgnVal + "/ 댓글할당 ::: " + cmntAsgnVal);
                
                if (timeVldResult) {
                    
                    if ((currNtabrdAsgnNocs != null && currNtabrdAsgnNocs != "") && (currCmntAsgnNocs != null && currCmntAsgnNocs != "")) {
                        
                        doSave();
                        
                    } else {
                        
                        util.Msg.confirm(app, "게시판 및 댓글 할당값이 입력되지 않았습니다.\n확인 버튼 클릭시 각 할당값이 '0'으로 등록됩니다.", null, function(){
                            // dmSearch에 게시판할당과 댓글할당 컬럼에 '0' 셋팅
                            dmInputAsgnNocs.setValue("NTABRD_ASGN_NOCS", 0);
                            dmInputAsgnNocs.setValue("CMNT_ASGN_NOCS", 0);
                            
                            doSave();
                        }, function(){
                            // 게시판할당 Control에 포커스 이동
                            app.lookup("nbe2").focus();
                        }, "안내");
                        
                    }
                    
                }
                
            }
            
            return false;
                
        }
        
    } else {
        console.log("변경사항 X");
        
        util.Msg.alert(app, "변경된 사항이 없습니다.", null, null, "안내");
    }
    
/*
 *  유영태 과장 작성
	//alert(app.lookup('dmSearch').getValue('DEPT_CD'));
	var crtrYM = app.lookup('dmSearch').getValue('YEAR_MONTH');
	for(var i = 0 ; i < COMBOBOX_CNT ; i++){
		var mbrNocsVal = app.lookup('ipb'+(i+1)).value;
		var bgngHr = app.lookup('cmbST'+(i+1)).value+":"+app.lookup('cmbSM'+(i+1)).value;
		var endHr = app.lookup('cmbET'+(i+1)).value+":"+app.lookup('cmbEM'+(i+1)).value;
		
		//app.lookup('dsList').setValue(i, 'BIZ_PLAN_MNG_NO', value);
		app.lookup('dsList').setValue(i, 'MBR_NOCS', mbrNocsVal);
		app.lookup('dsList').setValue(i, 'BGNG_HR', bgngHr);
		app.lookup('dsList').setValue(i, 'END_HR', endHr);
		app.lookup('dsList').setValue(i, 'CRTR_YM', crtrYM);
	}
	
	console.log(app.lookup('dmSearch').getValue('YEAR_MONTH'));
	
	doSave();
 */
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrd1SelectionChange(e){
    var grd1 = e.control;
    
    moDate = {};
    
    console.log("나의 위치는 여기다 ::: " + grd1.getSelectedRowIndex());
    
    var dsMonthWorkTime = app.lookup("dsMonthWorkTime");
    var vsStrTime = dsMonthWorkTime.getValue(grd1.getSelectedRowIndex(), "BGNG_HR");
    console.log("vsStrTime ::: " +vsStrTime);
    var vsStrMin = dsMonthWorkTime.getValue(grd1.getSelectedRowIndex(), "BGNG_MIN");
    console.log("vsStrMin ::: " +vsStrMin);
    var vsEndTime = dsMonthWorkTime.getValue(grd1.getSelectedRowIndex(), "END_HR");
    console.log("vsEndTime ::: " +vsEndTime);
    var vsEndMin = dsMonthWorkTime.getValue(grd1.getSelectedRowIndex(), "END_MIN");
    console.log("vsEndMin ::: " +vsEndMin);
    
    if (vsStrTime != null && vsStrTime != "") {
        moDate["strTime"] = vsStrTime;
        moBeforeStrDate = moBeforeStrDate.hour(vsStrTime);
        moStrDate = moStrDate.hour(vsStrTime);
    }
    
    if (vsStrMin != null && vsStrMin != "") {
        moDate["strMin"] = vsStrMin;
        moBeforeStrDate = moBeforeStrDate.minute(vsStrMin);
        moStrDate = moStrDate.minute(vsStrMin);
    }
    
    if (vsEndTime != null && vsEndTime != "") {
        moDate["endTime"] = vsEndTime;
        moBeforeEndDate = moBeforeEndDate.hour(vsEndTime);
        moEndDate = moEndDate.hour(vsEndTime);
        
        // 시작시간과 종료시간을 비교하는 로직에 의해 생긴 문제(시작시간 = 20:30 / 종료시간 = 00:30을 선택할 경우 함수 beforeCheckTime에서 return false가 떨어진다.) 해결 로직
        if (moBeforeStrDate.format("HH") >= "20" && moBeforeEndDate.format("HH") <= "06") {
            
            if (moBeforeStrDate.format("YYYYMMDD") == moBeforeEndDate.format("YYYYMMDD")) {
        
                moBeforeEndDate.add(1, "day");
                moEndDate.add(1, "day");
                console.log("변경 후 : " + moBeforeEndDate.format("YYYYMMDDHHmm"));
                
            } 
            
        } else {
            
            if (moBeforeStrDate.format("YYYYMMDD") < moBeforeEndDate.format("YYYYMMDD")) {
                moBeforeEndDate.add(-1, "day");
                moEndDate.add(-1, "day");
                console.log("변경 후 : " + moBeforeEndDate.format("YYYYMMDDHHmm"));
            }
            
        }
        
    }
    
    if (vsEndMin != null && vsEndMin != "") {
        moDate["endMin"] = vsEndMin;
        moBeforeEndDate = moBeforeEndDate.minute(vsEndMin);
        moEndDate = moEndDate.minute(vsEndMin);
    }
    
    console.log("moDate ::: " + moDate["strTime"] + "/" + moDate["strMin"] + "/" + moDate["endTime"] + "/" + moDate["endMin"]);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb1 = e.control;
    var vsStrTime = cmb1.value;
    
    moDate["strTime"] = vsStrTime;
    moBeforeStrDate = moBeforeStrDate.hour(vsStrTime);
    moStrDate = moStrDate.hour(vsStrTime);
    
    checkTime();
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmb1BeforeSelectionChange(e){
    /**
     * @type cpr.controls.ComboBox
     */
    var cmb1 = e.control;
    
    if (e.newSelection[0]) {
        moBeforeStrDate = moBeforeStrDate.hour(e.newSelection[0].value);
        
        if (!beforeCheckTime(e.control)) {
            e.preventDefault();
            if (e.oldSelection[0]) moBeforeStrDate = moBeforeStrDate.hour(e.oldSelection[0].value);
        }
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb2 = e.control;
    var vsStrMin = cmb2.value;
    
    moDate["strMin"] = vsStrMin;
    moBeforeStrDate = moBeforeStrDate.minute(vsStrMin);
    moStrDate = moStrDate.minute(vsStrMin);
    
    checkTime();
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmb2BeforeSelectionChange(e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb2 = e.control;
    
    if (e.newSelection[0]) {
        moBeforeStrDate = moBeforeStrDate.minute(e.newSelection[0].value);
        
        if (!beforeCheckTime(e.control)) {
            e.preventDefault();
            if (e.oldSelection[0]) moBeforeStrDate = moBeforeStrDate.minute(e.oldSelection[0].value);
        }
        
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb3 = e.control;
    var vsEndTime = cmb3.value;
    
    moDate["endTime"] = vsEndTime;
    moBeforeEndDate = moBeforeEndDate.hour(vsEndTime);
    moEndDate = moEndDate.hour(vsEndTime);
    
    checkTime();
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmb3BeforeSelectionChange(e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb3 = e.control;
    
    if (e.newSelection[0]) {
        moBeforeEndDate = moBeforeEndDate.hour(e.newSelection[0].value);
        
        // 시작시간과 종료시간을 비교하는 로직에 의해 생긴 문제(시작시간 = 20:30 / 종료시간 = 00:30을 선택할 경우 함수 beforeCheckTime에서 return false가 떨어진다.) 해결 로직
        if (moBeforeStrDate.format("HH") >= "20" && moBeforeEndDate.format("HH") <= "06") {
            
            if (moBeforeStrDate.format("YYYYMMDD") == moBeforeEndDate.format("YYYYMMDD")) {
        
                moBeforeEndDate.add(1, "day");
                moEndDate.add(1, "day");
                console.log("변경 후 : " + moBeforeEndDate.format("YYYYMMDDHHmm"));
                
            } 
            
        } else {
            
            if (moBeforeStrDate.format("YYYYMMDD") < moBeforeEndDate.format("YYYYMMDD")) {
                moBeforeEndDate.add(-1, "day");
                moEndDate.add(-1, "day");
                console.log("변경 후 : " + moBeforeEndDate.format("YYYYMMDDHHmm"));
            }
            
        }
        
        if (!beforeCheckTime(e.control)) {
            e.preventDefault();
            if (e.oldSelection[0]) moBeforeEndDate = moBeforeEndDate.hour(e.oldSelection[0].value);
        }
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb4 = e.control;
    var vsEndMin = cmb4.value;
    
    moDate["endMin"] = vsEndMin;
    moBeforeEndDate = moBeforeEndDate.minute(vsEndMin);
    moEndDate = moEndDate.minute(vsEndMin);
    
    checkTime();
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmb4BeforeSelectionChange(e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb4 = e.control;
    
    if (e.newSelection[0]) {
        moBeforeEndDate = moBeforeEndDate.minute(e.newSelection[0].value);
        
        if (!beforeCheckTime(e.control)) {
            e.preventDefault();
            if (e.oldSelection[0]) moBeforeEndDate = moBeforeEndDate.minute(e.oldSelection[0].value);
        }
    }
}

function beforeCheckTime(pcCtrl) {
    
    var vdBeforeStrDate = moment(moBeforeStrDate);
    var vdBeforeEndDate = moment(moBeforeEndDate);
    
    var vsStrTime = app.lookup("cmb1").value;
    var vsEndTime = app.lookup("cmb3").value;
    
    var vsStrMin = app.lookup("cmb2").value;
    var vsEndMin = app.lookup("cmb4").value;
    
    if (pcCtrl.id == "cmb1") {
        
        if (ValueUtil.isNull(vsEndTime)) return true;
        
        if (vdBeforeStrDate.format("HH") == vdBeforeEndDate.format("HH") &&
            ValueUtil.isNull(vsStrMin)) return true;
        
    } else if (pcCtrl.id == "cmb3") {
        
        if (ValueUtil.isNull(vsStrTime)) return true;
        
        if (vdBeforeStrDate.format("HH") == vdBeforeEndDate.format("HH") &&
            ValueUtil.isNull(vsEndMin)) return true;
        
    } else if (pcCtrl.id == "cmb2") {
        if (ValueUtil.isNull(vsStrTime) || ValueUtil.isNull(vsEndTime)) return true;
        
        if (ValueUtil.isNull(vsEndMin)) return true;
        
    } else {
        if (ValueUtil.isNull(vsStrTime) || ValueUtil.isNull(vsEndTime)) return true;
        
        if (ValueUtil.isNull(vsStrMin)) return true;
    }
    
    if (vdBeforeStrDate.format("YYYYMMDDHHmm") >= vdBeforeEndDate.format("YYYYMMDDHHmm")) {
        util.Msg.alert(app, "종료시간은 시작시간 보다 커야합니다.", null, function() {
            pcCtrl.focus();
        });
        return false;
    }
    
    return true;
}

function checkTime() {
    
    if (Object.keys(moDate).length > 3) {
        
        vnTotalTime = Math.floor(moment.duration(moEndDate.diff(moStrDate)).asMinutes());
        
        util.Control.setValue(app, "opt62", vnTotalTime);
        return vnTotalTime;
    }
}
