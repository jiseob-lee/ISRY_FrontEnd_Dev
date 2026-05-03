/************************************************
 * @파일명 : DocInstInfo.js
 * @프로그램명 :  
 * @작성자 : TaesooSong
 * @작성일자: 2022. 7. 7. 오전 10:38:17
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Kim.Myeong.Hee 2022-07-28
 ************************************************/
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 
/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    var dmInstInfo = app.lookup("dmInstInfo");
    var atfino = "";
    var cmnsinglefileupload = app.lookup("cmnsinglefileupload");
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        // app.lookup("grp2").redraw(); 
        atfino = dmInstInfo.getValue("ATFINO");
       
        if (atfino != "") {
            cmnsinglefileupload.setAppProperty("atfino", atfino);
        } else {
            cmnsinglefileupload.setAppProperty("atfino", "");
        }
        cmnsinglefileupload.setAppProperty("atcmflClNm", "0");
        cmnsinglefileupload.callAppMethod("getFiles");
        
        app.lookup("grpDetail").redraw();
        
        app.lookup("ipbTit4").focus();
    });
}

function doSave() {
    var vcfId = app.lookup("cmnsinglefileupload");
//    var vaFiles = vcfId.getFileList();
//    var voFile = vaFiles[0];
//    alert(voFile.type.toUpperCase());
//    if (voFile.type.toUpperCase() == "JPG" || voFile.type.toUpperCase() == "JPEG" || voFile.type.toUpperCase() == "PNG") {
//        
//    }
//    console.log("vcfId", vcfId);
    util.DataMap.setValue(app, "dmInstInfo", "ATFINO", vcfId.atfino);
    // 파일 명 칭으로 파일 이름 체크 필요.
//    alert(vcfId.atcmflClNm);
//    alert(vcfId.name);
//    alert(vcfId.fileName);
//    alert(vcfId.fileName);
//    return;
    util.Submit.send(app, "subSave", function(pbSuccess) {
    });
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    
    var cmnsinglefileupload = app.lookup("cmnsinglefileupload");
    
    // validation 체크
    var chk = validateChk();
    if(!chk) {
        return;
    }
    
    cmnsinglefileupload.callAppMethod("send", doSave);
}

function strLengthChk(str) {
    var len = 0;
    for (var i =0;i<str.length;i++) {
        console.log("여기서 오류냐? 33333");
        if (escape(str.charAt(i).length == 0)) {
            len++;
        }
        len++;
    }
    return len;
}

function validateChk() {
    var dm = app.lookup("dmInstInfo");
    var chk = true;
    
    if("" != dm.getValue("RPRS_ADDR") && null != dm.getValue("RPRS_ADDR")) {
        var len = strLengthChk(dm.getValue("RPRS_ADDR"));
        
        if(len > 100) {
            util.Msg.alert(app, "주소가 너무 깁니다.");
            return false;
        }
    }
    
    if("" != dm.getValue("RPRS_TELNO") && null != dm.getValue("RPRS_TELNO")) {
        var telno = dm.getValue("RPRS_TELNO").replace(/(\d{2,3})(\d{3,4})(\d{4})/, '$1-$2-$3');
        dm.setValue("RPRS_TELNO", telno);
    }
    if("" != dm.getValue("RPRS_FXNO") && null != dm.getValue("RPRS_FXNO")) {
        var faxNo = dm.getValue("RPRS_FXNO").replace(/(\d{2,3})(\d{3,4})(\d{4})/, '$1-$2-$3');
        dm.setValue("RPRS_FXNO", faxNo);
    }
    if("" != dm.getValue("HPGE_ADDR") && null != dm.getValue("HPGE_ADDR")) {
        var urlChk = urlTypeChk(dm.getValue("HPGE_ADDR"));
        if(!urlChk){
            util.Msg.alert(app, "홈페이지 URL 양식이 아닙니다.");
            return false;
        }
    }
    app.lookup("grpBoardDtl").redraw();
    return chk;
}

function urlTypeChk(domain) {
    var url = /^(((http(s?))\:\/\/)?)([0-9a-zA-Z\-]+\.)+[a-zA-Z]{2,6}(\:[0-9]+)?(\/\S*)?/;
    return url.test(domain);
}