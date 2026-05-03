/************************************************
 * @파일명 : ITGCMS_SC_023_01.js
 * @프로그램명 :  
 * @작성자 : KIM MYEONGHEE
 * @작성일자: 2022. 5. 2. 오후 1:30:11
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : KIM MYEONGHEE
 * [2022.8.3. Cha.Yoon.Hee 디자인 수정]
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var defaultPhone = "0516623229";

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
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
 * 데이터 저장
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdList", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdList")) return false;
	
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
	
    var initValue = app.getHostProperty("initValue");
    
    var dmParam = app.lookup("dmParam");

	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess) {
		if (pbSuccess) {
		    
		    //console.log("defaultPhone 1", defaultPhone);
		    
		    defaultPhone = dmParam.getValue("sender");
			
			//console.log("defaultPhone 2", defaultPhone);
			
            app.lookup("rdb1").value = "I";

            app.lookup("rdb2").value = "fixed";
    
            if (initValue != null) {
                
                // 내용
                if (initValue.CONTENTS != null) {
//                    dmParam.setValue("contents", initValue.CONTENTS);
                    app.lookup("txaSmsTxt2").value = initValue.CONTENTS;
                }
                
                // 수신 리스트
                if (initValue.RECEIVER_SMS != null) {
                    
                    var rowData = {
                        FLNM : initValue.RECEIVER_FLNM == null ? "" : initValue.RECEIVER_FLNM,
                        MBL_TELNO : initValue.RECEIVER_SMS
                    };
                    
                    var dsReceiver = app.lookup("dsReceiver");    
                    dsReceiver.addRowData(rowData);
                    dsReceiver.commit();
                
                } else if (initValue.RECEIVER_SMS_LIST != null) {
                    
                    /** @type cpr.data.DataSet */
                    var psSourceDataSet = initValue.RECEIVER_SMS_LIST;
                    var psTargetDataSet = app.lookup("dsReceiver");
                    //util.DataSet.copyToDataSet(app, psSourceDataSetId, psTargetDataSetId)
                    psSourceDataSet.copyToDataSet(psTargetDataSet);
                }
                
                // 발신 번호
                if (initValue.SENDER_SMS != null) {
                    dmParam.setValue("sender", initValue.SENDER_SMS);
                    app.lookup("rdb2").value = "modify";
                    
                } else {
                    app.lookup("rdb2").value = "fixed";
                }
            }
                
            
            
            util.Control.redraw(app, ["dtiReqDate2", "cmbStrTime2", "cmbStrMin2", "ipbCallTo2"]);
		}
	});
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdList", "CRM")) {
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
 * "주소록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/address_group/AddressGroup", "그룹 주소록", 940, 760, function(e) {
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {

            var dsReceiver = app.lookup("dsReceiver");
            
            /** @type cpr.data.DataSet */
            var returnValue = dialog.returnValue;
            
            for (var i=0; i < returnValue.getRowCount(); i++) {
                
                var datas = returnValue.getRowData(i);
                
                var USER_ID = datas["USER_ID"];
                var FLNM = datas["USER_NM_ENCPT"];
                var SXDC_SE_CD = datas["SXDC_SE_CD"];
                var MBL_TELNO = datas["USER_MBL_TELNO_ENCPT"] == null ? "" : datas["USER_MBL_TELNO_ENCPT"];
                var EML_ADDR = datas["USER_EML_ADDR_ENCPT"];
                var MSNGR_ID = datas["MSNGR_ID_ENCPT"];
                //var UNT_SYSTEM = datas["UNT_SYSTEM"];
                //var INST_NM = datas["INST_NM"];
                var MEMBER_TYPE = datas["USER_SE_CD_NM"];
                var MEMBER_NO = datas["USER_NO"];
                
                var rowData = {
                    USER_ID : USER_ID,
                    FLNM : FLNM,
                    SXDC_SE_CD : SXDC_SE_CD,
                    MBL_TELNO : MBL_TELNO.replace(/\D/g, ""),
                    EML_ADDR : EML_ADDR,
                    MSNGR_ID : MSNGR_ID,
                    MEMBER_TYPE : MEMBER_TYPE,
                    MEMBER_NO : MEMBER_NO
                };
                
                var cnt = dsReceiver.getConditionalRowCount("MEMBER_NO == '" + MEMBER_NO + "'");
                
                if (cnt == 0) {
                    dsReceiver.addRowData(rowData);
                }
                
                dsReceiver.commit();
            }
            
            console.log("dsReceiver", dsReceiver.getRowDataRanged());
        }
    }, {"what" : "sms"});
    
}

/*
 * 텍스트 에리어에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onTxaSmsTxt2Keyup(e){
    var txaSmsTxt2 = e.control;
   
    var opt3 = app.lookup("opt3");
    opt3.value = txaSmsTxt2.length;
}

/*
 * "문자보내기" 버튼(btnAdd)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddClick(e){
    var btnAdd = e.control;
    
    var ipbCallTo2 = app.lookup("ipbCallTo2");
    if (ipbCallTo2.value == "") {
        util.Msg.alert(app, "발신자 전화번호를 입력해주시기 바랍니다.");
        return;
    }
    //if (ipbCallTo2.value.length != 12) {
        //util.Msg.alert(app, "발신자 전화번호는 12자리 수여야 합니다.");
        //return;
    //}
    
    var txaSmsTxt2 = app.lookup("txaSmsTxt2");
    if (txaSmsTxt2.value == null || txaSmsTxt2.value.trim() == "") {
        util.Msg.alert(app, "메시지 내용을 입력해주시기 바랍니다.");
        return;
    }
    
    var dsReceiver = app.lookup("dsReceiver");
    var dsReceiver2 = app.lookup("dsReceiver2");
    
    dsReceiver2.clear();
    
    var grd1 = app.lookup("grd1");
    for (var i=0; i < dsReceiver.getRowCount(); i++) {
        if (grd1.isCheckedRow(i)) {
            //console.log("i", i);
            dsReceiver2.addRowData(dsReceiver.getRowData(i));
        }
    }
    
    //console.log("dsReceiver2", dsReceiver2.getRowDataRanged());
    
    //return;
    
    var receiverCount = dsReceiver2.getRowCount();
    if (receiverCount == 0) {
        util.Msg.alert(app, "수신자가 없습니다.");
        return;
    }
    
    var count = 0;
    
    for (var i=0; i < dsReceiver2.getRowCount(); i++) {
        var rowData = dsReceiver2.getRowData(i);
        if (rowData["MBL_TELNO"].length < 2 || rowData["MBL_TELNO"].substring(0, 2) != "01" 
            || !(rowData["MBL_TELNO"].length == 10 || rowData["MBL_TELNO"].length == 11)) {
            count++;
        }
    }
    
    if (count > 0) {
        util.Msg.alert(app, "전체 " + dsReceiver2.getRowCount() + "건 중에서\n" + count + "건은 번호가 01로 시작하지 않거나\n자리수가 맞지 않아서 제외됩니다.", null, function(){
             afterCheck();
         });
    } else {
        afterCheck();
    }
        
}

function afterCheck() {
    
    var dsReceiver = app.lookup("dsReceiver2");
    
    for (var i = dsReceiver.getRowCount() - 1; i >= 0; i--) {
        
        var rowData = dsReceiver.getRowData(i);
        
        if (rowData["MBL_TELNO"].length < 2 || rowData["MBL_TELNO"].substring(0, 2) != "01"
            || !(rowData["MBL_TELNO"].length == 10 || rowData["MBL_TELNO"].length == 11)) {
            dsReceiver.deleteRow(i);
            //console.log("delete", i);
        }
    }
    dsReceiver.commit();
    
    
    var dmParam = app.lookup("dmParam");
    var reserveYN = dmParam.getValue("reserveYN");
    
    var dtiReqDate2 = app.lookup("dtiReqDate2");
    var cmbStrTime2 = app.lookup("cmbStrTime2");
    var cmbStrMin2 = app.lookup("cmbStrMin2");
    
    if (reserveYN == "R") {
        if (dtiReqDate2.value == null || dtiReqDate2.value == "") {
            util.Msg.alert(app, "예약 전송 날짜를 선택해주시기 바랍니다.");
            return;
        }
        if (cmbStrTime2.value == null || cmbStrTime2.value == "") {
            util.Msg.alert(app, "예약 전송 시간을 선택해주시기 바랍니다.");
            return;
        }
        if (cmbStrMin2.value == null || cmbStrMin2.value == "") {
            util.Msg.alert(app, "예약 전송 분을 선택해주시기 바랍니다.");
            return;
        }
        
        var dt = new Date();
        var year = dt.getFullYear();
        var month = dt.getMonth() + 1;
        var date = dt.getDate();
        var hour = dt.getHours();  // 0-23
        var minutes = dt.getMinutes();  // 0-59
        
        var dateStr = year + "" + (month < 10 ? "0" + month : month) + "" + (date < 10 ? "0" + date : date)
                    + "" + (hour < 10 ? "0" + hour : hour) + "" + (minutes < 10 ? "0" + minutes : minutes);
        
        var reserveTime1 = dtiReqDate2.value + "" + cmbStrTime2.value + "" + cmbStrMin2.value;

        //console.log("dateStr", dateStr);
        //console.log("reserveTime1", reserveTime1.replace(/\-/g, ""));
        
        if (Number(reserveTime1.replace(/\-/g, "")) < Number(dateStr)) {
            util.Msg.alert(app, "예약시간이 초과되었습니다.");
            return;
        }
        
        var reserveTime = dtiReqDate2.value + " " + cmbStrTime2.value + ":" + cmbStrMin2.value;
        //console.log("reserveTime", reserveTime);
        
        dmParam.setValue("reserveTime", reserveTime);
    }
    
    var grd1 = app.lookup("grd1");
    
    if(grd1.getCheckRowIndices().length == 0){
        util.Msg.alert(app, "수신 리스트에서 대상자를 선택해주세요.");
        false;
    }else {
        if (dsReceiver.getRowCount() > 0) {
            
            util.Submit.send(app, "subSend", function(pbSuccess) {
                if (pbSuccess) {
                    if (reserveYN == "R") {
                        util.Msg.alert(app, "예약되었습니다.");
                    } else {
                        util.Msg.alert(app, "발송되었습니다.");
                    }
                    app.getHost().returnValue = "success";
                }
            });
        }
    }
    
}

/*
 * "연락처추가" 버튼(btnAddTelNo2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddTelNo2Click(e){
    var btnAddTelNo2 = e.control;
    var ipbCallFrom4 = app.lookup("ipbCallFrom4");  // 성명
    var ipbCallFrom3 = app.lookup("ipbCallFrom3");  // 휴대전화번호
    
    if (ipbCallFrom4.value == null || ipbCallFrom4.value == "") {
        util.Msg.alert(app, "성명을 입력해주시기 바랍니다.");
        return;
    }
    if (ipbCallFrom3.value == null || ipbCallFrom3.value == "") {
        util.Msg.alert(app, "휴대전화번호를 입력해주시기 바랍니다.");
        return;
    }
    
    var rowData = {
        FLNM : ipbCallFrom4.value,
        MBL_TELNO : ipbCallFrom3.value
    };
    
    //console.log("rowData", rowData);
    
    var dsReceiver = app.lookup("dsReceiver");    
    dsReceiver.addRowData(rowData);
    dsReceiver.commit();
    
    ipbCallFrom4.value = "";
    ipbCallFrom3.value = "";
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbCurState2SelectionChange(e){
    var cmbCurState2 = e.control;
    if (cmbCurState2.value == "I") {
        app.lookup("dtiReqDate2").value = "";
        app.lookup("cmbStrTime2").value = "";
        app.lookup("cmbStrMin2").value = "";
    }
    
    util.Control.redraw(app, ["dtiReqDate2", "cmbStrTime2", "cmbStrMin2"]);
}

/*
 * "삭제" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    var grd1 = app.lookup("grd1");
    var sels = grd1.getCheckRowIndices();
    
    //var dsAddress = app.lookup("dsAddress");
    var dsReceiver = app.lookup("dsReceiver");
    
    //console.log("sels", sels);
    
    if (sels == null || sels.length == 0) {
        util.Msg.alert(app, "항목을 선택해주시기 바랍니다.");
        return;
    }
    
    if (confirm(sels.length + "개 항목을 삭제하시겠습니까?")) {
        for (var i=0; i < sels.length; i++) {
            dsReceiver.deleteRow(sels[i]);
        }
        
        dsReceiver.commit();
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e){
    //var rdb1 = e.control;
    
    var cmbCurState2 = e.control;
    if (cmbCurState2.value == "I") {
        app.lookup("dtiReqDate2").value = "";
        app.lookup("cmbStrTime2").value = "";
        app.lookup("cmbStrMin2").value = "";
    }
    
    util.Control.redraw(app, ["dtiReqDate2", "cmbStrTime2", "cmbStrMin2"]);
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDtiReqDate2ValueChange(e){
    var dtiReqDate2 = e.control;
    
    /*
    var dtiReqDate2 = app.lookup("dtiReqDate2");
    var cmbStrTime2 = app.lookup("cmbStrTime2");
    var cmbStrMin2 = app.lookup("cmbStrMin2");
    
    console.log("dtiReqDate2", dtiReqDate2.value);
    
    var dt = new Date();
    var year = dt.getFullYear();
    var month = dt.getMonth() + 1;
    var date = dt.getDate();
    var hour = dt.getHours();  // 0-23
    var minutes = dt.getMinutes();  // 0-59
    
    var dateStr = year + (month < 10 ? "0" + month : month) + (date < 10 ? "0" + date : date);
    
    console.log(dateStr);
    console.log(dtiReqDate2.value.replace(/\D/g, ''));
    
    if (Number(dtiReqDate2.value.replace(/\D/g, '')) < Number(dateStr)) {
        console.log("impossible.");
    } else {
        console.log("possible.");
    }
    */
    
    if (!checkReserveTime()) {
        util.Msg.alert(app, "과거 시간으로 설정할 수 없습니다.", null, function(){
             dtiReqDate2.value = "";
         });
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbStrTime2SelectionChange(e){
    var cmbStrTime2 = e.control;
    
    if (!checkReserveTime()) {
        util.Msg.alert(app, "과거 시간으로 설정할 수 없습니다.", null, function(){
             cmbStrTime2.value = "";
         });
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbStrMin2SelectionChange(e){
    var cmbStrMin2 = e.control;
    
    if (!checkReserveTime()) {
        util.Msg.alert(app, "과거 시간으로 설정할 수 없습니다.", null, function(){
             cmbStrMin2.value = "";
         });
    }
}

function checkReserveTime() {
    
    var dtiReqDate2 = app.lookup("dtiReqDate2");
    var cmbStrTime2 = app.lookup("cmbStrTime2");
    var cmbStrMin2 = app.lookup("cmbStrMin2");
    
    //console.log("dtiReqDate2", dtiReqDate2.value);
    
    var dt = new Date();
    var year = dt.getFullYear();
    var month = dt.getMonth() + 1;
    var date = dt.getDate();
    var hour = dt.getHours();  // 0-23
    var minutes = dt.getMinutes();  // 0-59
    
    var dateStr = year + "" + (month < 10 ? "0" + month : month) + "" + (date < 10 ? "0" + date : date);
    
    //console.log(dateStr);
    //console.log(dtiReqDate2.value.replace(/\D/g, ''));
    
    if (dtiReqDate2.value != null && dtiReqDate2.value != "") {
        if (Number(dtiReqDate2.value.replace(/\D/g, '')) < Number(dateStr)) {
            //console.log("impossible.");
            return false;
        } else {
            //console.log("possible.");
        }
        
        if (cmbStrTime2.value != null && cmbStrTime2.value != "" && cmbStrMin2.value != null && cmbStrMin2.value != "") {
            var d = Number(dtiReqDate2.value.replace(/\D/g, ''))
            //if (hour == 0) {
                //hour = 24;
                //d = Number(dtiReqDate2.value.replace(/\D/g, '')) - 1;
            //}
            
            if (d < Number(dateStr)) {
                //console.log("impossible.");
                return false;
            } else if (d == Number(dateStr)) {
                var h = Number(cmbStrTime2.value);
                var m = Number(cmbStrMin2.value);
                //console.log("h", h, "hour", hour);
                //console.log("m", m, "minutes", minutes);
                if (h < hour) {
                    return false;
                } else if (h == hour && m <= minutes) {
                    return false;
                }
            }
            
        } else if (cmbStrTime2.value != null && cmbStrTime2.value != "") {
            var d = Number(dtiReqDate2.value.replace(/\D/g, ''))
            //if (hour == 0) {
                //hour = 24;
                //d = Number(dtiReqDate2.value.replace(/\D/g, '')) - 1;
            //}
            
            if (d < Number(dateStr)) {
                //console.log("impossible.");
                return false;
            } else if (d == Number(dateStr)) {
                var h = Number(cmbStrTime2.value);
                if (h < hour) {
                    return false;
                }
            }
        }
        
    }
    
    return true;
}

/*
 * "연락처추가" 버튼(btnAddTelNo2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddTelNo2Click2(e){
    var btnAddTelNo2 = e.control;
    
    var ipbCallFrom4 = app.lookup("ipbCallFrom4");  // 성명
    var ipbCallFrom3 = app.lookup("ipbCallFrom3");  // 휴대전화번호
    
    if (ipbCallFrom4.value == null || ipbCallFrom4.value == "") {
        util.Msg.alert(app, "이름을 입력해주시기 바랍니다.");
        return;
    }
    if (ipbCallFrom3.value == null || ipbCallFrom3.value == "") {
        util.Msg.alert(app, "휴대전화번호를 입력해주시기 바랍니다.");
        return;
    }
    
    var rowData = {
        FLNM : ipbCallFrom4.value,
        MBL_TELNO : ipbCallFrom3.value
    };
    
    //console.log("rowData", rowData);
    
    var dsReceiver = app.lookup("dsReceiver");    
    dsReceiver.addRowData(rowData);
    dsReceiver.commit();
    
    ipbCallFrom4.value = "";
    ipbCallFrom3.value = "";
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb2SelectionChange(e){
    var rdb2 = e.control;
    
    var ipbCallTo2 = app.lookup("ipbCallTo2");
    
    if (rdb2.value == "fixed") {
        ipbCallTo2.value = defaultPhone;
        ipbCallTo2.readOnly = true;
        
    } else if (rdb2.value == "modify") {
        ipbCallTo2.value = "";
        ipbCallTo2.readOnly = false;
    }
}
