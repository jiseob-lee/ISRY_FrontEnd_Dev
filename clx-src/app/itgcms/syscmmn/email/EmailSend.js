/************************************************
 * @파일명 : ITGCMS_SC_023_02.js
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

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    var initValue = "";
    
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
	
	// 화면 구성시 필요한 데이터 조회
	//util.Submit.send(app, "subOnload", function(pbSuccess) {
		//if (pbSuccess) {
			
		//}
	//});
	
	var initValue = app.getHostProperty("initValue");
	
	if (initValue != null) {
    	
    	var vcHtmlEdit = app.lookup("cmnHtmlEditorRcmmCn");
    	
    	// 내용
    	if (initValue.LINK_RETE_CN != null) {
            vcHtmlEdit.setValue(initValue.LINK_RETE_CN.replace(/\n/g, "<br/>"), true);
    	}
    	
    	if (initValue.CONTENTS != null) {
    	    if (initValue.HTML) {
    	        vcHtmlEdit.setValue(initValue.CONTENTS, true);
    	    } else {
    	        vcHtmlEdit.setValue(initValue.CONTENTS);
    	    }
    	}
    	
    	// 수신 리스트
    	if (initValue.RECEIVER_EMAIL != null) {
    	    
            var rowData = {
                FLNM : initValue.RECEIVER_FLNM == null ? "" : initValue.RECEIVER_FLNM,
                EML_ADDR : initValue.RECEIVER_EMAIL
            };
            
            var dsReceiver = app.lookup("dsReceiver");    
            dsReceiver.addRowData(rowData);
            dsReceiver.commit();
    	
    	} else if (initValue.RECEIVER_EMAIL_LIST != null) {
    	    
    	    /** @type cpr.data.DataSet */
    	    var psSourceDataSet = initValue.RECEIVER_EMAIL_LIST;
    	    var psTargetDataSet = app.lookup("dsReceiver");
    	    //util.DataSet.copyToDataSet(app, psSourceDataSetId, psTargetDataSetId)
    	    psSourceDataSet.copyToDataSet(psTargetDataSet);
    	}
    	
    	// 제목
    	if (initValue.EMAIL_TITLE != null) {
    	    var dmParam = app.lookup("dmParam");
    	    dmParam.setValue("title", initValue.EMAIL_TITLE);
    	}
	}
	
    app.lookup("rdb1").value = "I";

    // 발신자 메일 주소
    //app.lookup("rdb2").value = "modify";
    //var ipb1 = app.lookup("ipb1");
    //ipb1.value = util.Auth.getUserInfo(app, "USER_NM");
    //ipb1.readOnly = false;
    //var ipbMailFrom = app.lookup("ipbMailFrom");
    //ipbMailFrom.value = util.Auth.getUserInfo(app, "EMAIL");
    //ipbMailFrom.readOnly = false;
    
	util.Control.redraw(app, ["dtiReqDate", "cmbStrTime", "cmbStrMin", "grpContent"]);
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
                var MBL_TELNO = datas["USER_MBL_TELNO_ENCPT"] == null ? "" : datas["USER_MBL_TELNO_ENCPT"].replace(/\D/g, '');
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
                    MBL_TELNO : MBL_TELNO,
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
        }
    }, {"what" : "email"});
    
}

/*
 * "메일보내기" 버튼(btnAdd)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddClick(e){
    var btnAdd = e.control;
    
    btnAdd.enabled = false;
    
    var vcHtmlEdit = app.lookup("cmnHtmlEditorRcmmCn");
    var vsContent = vcHtmlEdit.getValue();
    
    var dmParam = app.lookup("dmParam");
    
    dmParam.setValue("contents", vsContent);
    
    
    if (dmParam.getValue("sender") == null || dmParam.getValue("sender") == "") {
        util.Msg.alert(app, "발송자 이메일을 입력해주시기 바랍니다.");
        return;
    }
    
    if (!util.Validator.emailCheck(dmParam.getValue("sender"))) {
        util.Msg.alert(app, "보내는 이메일 주소가 유효하지 않습니다.");
        //ipbMailFrom.value = "";
        return;
    }
    
    var dsReceiver = app.lookup("dsReceiver");
    if (dsReceiver.getRowCount() < 1) {
        util.Msg.alert(app, "수신자를 지정해주시기 바랍니다.");
        return;
    }
    
    if (dmParam.getValue("title") == null || dmParam.getValue("title").trim() == "") {
        util.Msg.alert(app, "제목을 입력해주시기 바랍니다.");
        return;
    }
    
    var count = 0;
    for (var i=0; i < dsReceiver.getRowCount(); i++) {
        var rowData = dsReceiver.getRowData(i);
        if (rowData["EML_ADDR"] == null || rowData["EML_ADDR"].trim() == "") {
            count++;
        }
    }
    
    if (count > 0) {
        util.Msg.alert(app, "전체 " + dsReceiver.getRowCount() + "건 중에서\n" + count + "건은 이메일 주소가 없어서 제외됩니다.", null, function(){
             afterCheckFile();
         });
    } else {
		afterCheckFile();
	}
}

function afterCheckFile() {
    var cmnMultifileUpload1 = app.lookup("cmnMultifileUpload1");
    cmnMultifileUpload1.send(afterCheck);
}

function afterCheck() {

    var dmParam = app.lookup("dmParam");

    var cmnMultifileUpload1 = app.lookup("cmnMultifileUpload1");
    var atfino1 = cmnMultifileUpload1.getAppProperty("atfino");
    if (atfino1 != null && atfino1 != "") {
        dmParam.setValue("atfino", atfino1);
    } else {
        dmParam.setValue("atfino", "");
    }
    
	var dsReceiver = app.lookup("dsReceiver");
    
    for (var i = dsReceiver.getRowCount() - 1; i >= 0; i--) {
        var rowData = dsReceiver.getRowData(i);
        if (rowData["EML_ADDR"] == null || rowData["EML_ADDR"].trim() == "") {
            dsReceiver.deleteRow(i);
            //console.log("delete", i);
        }
    }
    dsReceiver.commit();
    
    var reserveYN = dmParam.getValue("reserveYN");
    
    var dtiReqDate2 = app.lookup("dtiReqDate");
    var cmbStrTime2 = app.lookup("cmbStrTime");
    var cmbStrMin2 = app.lookup("cmbStrMin");
    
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
        
        if (Number(reserveTime1.replace(/\-/g, "")) < Number(dateStr)) {
            util.Msg.alert(app, "예약시간이 초과되었습니다.");
            return;
        }
        
        var reserveTime = dtiReqDate2.value + cmbStrTime2.value + cmbStrMin2.value + "00";
        
        //console.log("reserveTime", reserveTime);
        
        dmParam.setValue("reserveTime", reserveTime);
    }
    
    if (dsReceiver.getRowCount() > 0) {
        
        util.Submit.send(app, "subSave", function(pbSuccess) {
        	if (pbSuccess) {
        	    if (reserveYN == "R") {
                    util.Msg.alert(app, "이메일이 예약 발송되었습니다.");
        	    } else {
                    util.Msg.alert(app, "이메일이 발송되었습니다.");
        		}
        		
        		
        		var btnAdd = app.lookup("btnAdd");
    			btnAdd.enabled = true;
    
        		
        		var cmnMultifileUpload1 = app.lookup("cmnMultifileUpload1");
        		cmnMultifileUpload1.setAppProperty("atfino", "");
        		cmnMultifileUpload1.removeAllFiles();
        		
        		app.getHost().returnValue = "success";
        		//console.log("returnValue 2", app.getHost().returnValue);
        		
        		if (app.getHostProperty("initValue") != null) {
                    app.close();
        		}
        		
        	} else {
        		
        		util.Msg.alert(app, "이메일이 발송이 실패하였습니다.");
        		
        		var btnAdd = app.lookup("btnAdd");
    			btnAdd.enabled = true;
        	}
        });
    
    } else {
        
        util.Msg.alert(app, "메일 수신자가 없습니다.");
        
		var btnAdd = app.lookup("btnAdd");
		btnAdd.enabled = true;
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
        app.lookup("dtiReqDate").value = "";
        app.lookup("cmbStrTime").value = "";
        app.lookup("cmbStrMin").value = "";        
    } 
    
    util.Control.redraw(app, ["dtiReqDate", "cmbStrTime", "cmbStrMin"]);
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDtiReqDateValueChange(e){
    var dtiReqDate = e.control;
    
    if (!checkReserveTime()) {
        util.Msg.alert(app, "과거 시간으로 설정할 수 없습니다.", null, function(){
             dtiReqDate.value = "";
         });
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbStrTimeSelectionChange(e){
    var cmbStrTime = e.control;
    
    if (!checkReserveTime()) {
        util.Msg.alert(app, "과거 시간으로 설정할 수 없습니다.", null, function(){
             cmbStrTime.value = "";
         });
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbStrMinSelectionChange(e){
    var cmbStrMin = e.control;
    
    if (!checkReserveTime()) {
        util.Msg.alert(app, "과거 시간으로 설정할 수 없습니다.", null, function(){
             cmbStrMin.value = "";
         });
    }
}


function checkReserveTime() {
    
    var dtiReqDate2 = app.lookup("dtiReqDate");
    var cmbStrTime2 = app.lookup("cmbStrTime");
    var cmbStrMin2 = app.lookup("cmbStrMin");
    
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
    
    
    util.Msg.confirm(app, sels.length + "개 항목을 삭제하시겠습니까?", null, function() {
        
        for (var i=0; i < sels.length; i++) {
            dsReceiver.deleteRow(sels[i]);
        }
        
        dsReceiver.commit();
        
    }, null, "개인정보 삭제 확인");
    
}

/*
 * "이메일추가" 버튼(btnAddTelNo2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddTelNo2Click(e){
    var btnAddTelNo2 = e.control;
    
    var ipbCallFrom4 = app.lookup("ipbCallFrom4");  // 성명
    var ipbCallFrom3 = app.lookup("ipbCallFrom3");  // 이메일
    
    if (ipbCallFrom4.value == null || ipbCallFrom4.value == "") {
        util.Msg.alert(app, "이름을 입력해주시기 바랍니다.");
        return;
    }
    if (ipbCallFrom3.value == null || ipbCallFrom3.value == "") {
        util.Msg.alert(app, "이메일을 입력해주시기 바랍니다.");
        return;
    }
    
    if (!util.Validator.emailCheck(ipbCallFrom3.value)) {
        util.Msg.alert(app, "이메일 형식을 확인해주시기 바랍니다.");
        return;
    }
    
    var rowData = {
        FLNM : ipbCallFrom4.value,
        EML_ADDR : ipbCallFrom3.value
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
    
    var ipbMailFrom = app.lookup("ipbMailFrom");
    var ipb1 = app.lookup("ipb1");
    
    if (rdb2.value == "fixed") {
        
        ipb1.value = "관리자";
        ipb1.readOnly = true;
    
        ipbMailFrom.value = "cyber1388@kyci.or.kr";
        ipbMailFrom.readOnly = true;
        
    } else if (rdb2.value == "modify") {
            
        ipb1.value = "";
        ipb1.readOnly = false;
    
        ipbMailFrom.value = "";
        ipbMailFrom.readOnly = false;
    }
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpbMailFromValueChange(e){
    var ipbMailFrom = e.control;
    
    if (ipbMailFrom.value != null && ipbMailFrom.value != "") {
        if (!util.Validator.emailCheck(ipbMailFrom.value)) {
            util.Msg.alert(app, "보내는 이메일 주소가 유효하지 않습니다.", null, function(){
				 ipbMailFrom.value = "";
				//return;
			 });
        }
    }
    
}
